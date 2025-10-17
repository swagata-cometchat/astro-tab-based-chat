import { useEffect, useState } from "react";
import {
  CometChatUIKit,
  CometChatConversations,
  CometChatUsers,
  CometChatGroups,
  CometChatCallLogs,
  CometChatMessageHeader,
  CometChatMessageList,
  CometChatMessageComposer,
} from "@cometchat/chat-uikit-react";
import "@cometchat/chat-uikit-react/css-variables.css";
import CometChatTabs from "./CometChatTabs.jsx";
import { initCometChat } from "../lib/cometchat-init.js";

const LOGIN_UID = import.meta.env.PUBLIC_COMETCHAT_LOGIN_UID; // UID of the user to log in as

export default function TabbedChat() {
  const [phase, setPhase] = useState("boot"); // boot | ready | error
  const [errorMsg, setErrorMsg] = useState("");

  const [activeTab, setActiveTab] = useState("chats"); // chats | calls | users | groups

  const [selectedUser, setSelectedUser]   = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Use the centralized init function
        await initCometChat();

        // Check if current logged-in user matches the desired UID
        let me = await CometChatUIKit.getLoggedinUser();
        if (!me || me.getUid() !== LOGIN_UID) {
          // Logout current user if different UID, then login with correct UID
          if (me) {
            await CometChatUIKit.logout();
          }
          me = await CometChatUIKit.login(LOGIN_UID);
        }

        if (!cancelled) setPhase("ready");
      } catch (e) {
        console.error("TabbedChat init error:", e);
        if (!cancelled) {
          setErrorMsg(String(e?.message || e));
          setPhase("error");
        }
      }
    })();

    return () => { cancelled = true; };
  }, [LOGIN_UID]); // Add LOGIN_UID as dependency so effect runs when UID changes

  const handleSelect = (item) => {
    // item can be Conversation, User, Group, or Call
    const maybeConv = item?.getConversationWith ? item.getConversationWith() : null;
    const picked = maybeConv || item;

    if (picked?.getUid) {
      setSelectedUser(picked);
      setSelectedGroup(null);
      setActiveTab("chats"); // keep in chats context
    } else if (picked?.getGuid) {
      setSelectedGroup(picked);
      setSelectedUser(null);
      setActiveTab("chats"); // show messages in same area
    } else {
      // For calls tab, we don’t open message panel
      setSelectedUser(null);
      setSelectedGroup(null);
    }
  };

  if (phase === "boot")  return <div style={{ padding: 16 }}>Loading…</div>;
  if (phase === "error") return <div style={{ padding: 16, color: "crimson" }}><b>CometChat error:</b> {errorMsg}</div>;

  return (
    <div className="cc-tabbed">
      {/* LEFT: Sidebar */}
      <div className="cc-tabbed__sidebar">
        <div className="cc-tabbed__list">
          {activeTab === "chats" && (
            <CometChatConversations onItemClick={handleSelect} />
          )}

          {activeTab === "calls" && (
            <CometChatCallLogs
              onItemClick={(call) => {
                // If you integrate Calls SDK later, you can open call details here
                console.log("Call log clicked:", call);
              }}
            />
          )}

          {activeTab === "users" && (
            <CometChatUsers
              onItemClick={(user) => handleSelect(user)}
            />
          )}

          {activeTab === "groups" && (
            <CometChatGroups
              onItemClick={(group) => handleSelect(group)}
            />
          )}
        </div>

        {/* Tabs bar at bottom */}
        <CometChatTabs
          activeTab={activeTab}
          onTabClicked={(t) => setActiveTab(t.name.toLowerCase())}
        />
      </div>

      {/* RIGHT: Messages panel (appears for chats/users/groups) */}
      <div className="cc-tabbed__main">
        {activeTab === "calls" ? (
          <div className="cc-tabbed__empty">Select a call log</div>
        ) : selectedUser || selectedGroup ? (
          <>
            <CometChatMessageHeader user={selectedUser} group={selectedGroup} />
            <div className="cc-tabbed__list-slot">
              <CometChatMessageList user={selectedUser} group={selectedGroup} />
            </div>
            <CometChatMessageComposer user={selectedUser} group={selectedGroup} />
          </>
        ) : (
          <div className="cc-tabbed__empty">Select a conversation to start</div>
        )}
      </div>
    </div>
  );
}
