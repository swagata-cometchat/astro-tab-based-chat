import { useState } from "react";
// CSS styling is handled by tabs-layout.css imported in the main page

const chatsIcon  = "/assets/chats.svg";
const callsIcon  = "/assets/calls.svg";
const usersIcon  = "/assets/users.svg";
const groupsIcon = "/assets/groups.svg";

export default function CometChatTabs({ activeTab = "chats", onTabClicked = () => {} }) {
  const [hover, setHover] = useState("");

  const items = [
    { name: "CHATS",  icon: chatsIcon  },
    { name: "CALLS",  icon: callsIcon  },
    { name: "USERS",  icon: usersIcon  },
    { name: "GROUPS", icon: groupsIcon },
  ];

  return (
    <div className="cometchat-tab-component">
      {items.map((t) => {
        const key = t.name.toLowerCase();
        const active = activeTab === key || hover === key;
        return (
          <div
            key={t.name}
            className="cometchat-tab-component__tab"
            onClick={() => onTabClicked({ name: t.name })}
            onMouseEnter={() => setHover(key)}
            onMouseLeave={() => setHover("")}
          >
            {/* if icons not present, this still renders a label-only tab */}
            {t.icon ? (
              <div
                className={
                  "cometchat-tab-component__tab-icon " +
                  (active ? "cometchat-tab-component__tab-icon-active" : "")
                }
                style={{
                  WebkitMaskImage: `url(${t.icon})`,
                  maskImage: `url(${t.icon})`,
                }}
              />
            ) : null}
            <div
              className={
                "cometchat-tab-component__tab-text " +
                (active ? "cometchat-tab-component__tab-text-active" : "")
              }
            >
              {t.name}
            </div>
          </div>
        );
      })}
    </div>
  );
}
