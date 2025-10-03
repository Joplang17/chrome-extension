/* global chrome */
import React, { useState, useEffect, useCallback } from "react";
import { set, get } from "idb-keyval";

function Popup() {
  const [count, setCount] = useState(0);
  const [apiList, setApiList] = useState([]);

  const filterApiUrls = useCallback((urls) => {
    return urls.filter((url) => {
      try {
        const pathname = new URL(url).pathname.toLowerCase();
        return !pathname.match(
          /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|eot|map|json)$/i
        );
      } catch {
        return false;
      }
    });
  }, []);

  const saveUrlsToDB = useCallback(
    async (urls) => {
      const existing = (await get("apiUrls")) || [];
      const filtered = filterApiUrls(urls);
      const merged = [...new Set([...existing, ...filtered])];
      await set("apiUrls", merged);
      setCount(merged.length);
      setApiList(merged);
    },
    [filterApiUrls]
  );

  useEffect(() => {
    const fetchUrls = async () => {
      if (!chrome?.runtime?.sendMessage) {
        const existing = (await get("apiUrls")) || [];
        const mockUrls = [
          "https://api.example.com/users",
          "https://api.example.com/orders",
          "https://api.example.com/products",
        ];
        await saveUrlsToDB([...existing, ...mockUrls]);
        return;
      }

      chrome.runtime.sendMessage({ type: "getUrls" }, async (response) => {
        if (response?.urls?.length) {
          await saveUrlsToDB(response.urls);
        } else {
          const existing = (await get("apiUrls")) || [];
          setCount(existing.length);
          setApiList(existing);
        }
      });
    };

    fetchUrls();
    const interval = setInterval(fetchUrls, 2000);
    return () => clearInterval(interval);
  }, [saveUrlsToDB]);

  return (
    <div
      style={{
        width: "350px",
        height: "400px",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#f9f9f9",
        border: "1px solid #ddd",
        borderRadius: "8px",
        fontFamily: "Arial, sans-serif",
        padding: "12px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "18px", color: "#333" }}>API Tracker</h2>
        <div
          style={{
            fontSize: "16px",
            fontWeight: "bold",
            color: "#007acc",
            background: "#e6f2ff",
            padding: "6px 12px",
            borderRadius: "6px",
          }}
        >
          {count} APIs
        </div>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          border: "1px solid #ccc",
          borderRadius: "6px",
          padding: "8px",
          background: "#fff",
        }}
      >
        {apiList.length > 0 ? (
          <ul style={{ padding: 0, margin: 0, listStyle: "none" }}>
            {apiList.map((api, idx) => (
              <li
                key={idx}
                style={{
                  padding: "6px 8px",
                  borderBottom: "1px solid #eee",
                  fontSize: "12px",
                  wordBreak: "break-all",
                }}
              >
                {api}
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ textAlign: "center", color: "#999", fontSize: "12px" }}>
            No APIs captured yet
          </p>
        )}
      </div>
    </div>
  );
}

export default Popup;
