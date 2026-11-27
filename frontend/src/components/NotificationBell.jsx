import React, { useState, useEffect, useRef } from "react";
import { FaBell, FaExclamationTriangle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./NotificationBell.css";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);
  const prevCountRef = useRef(null);
  const isOpenRef = useRef(isOpen);
  const navigate = useNavigate();

  // Keep ref in sync to access current value inside setInterval
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const playNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1046.50, audioCtx.currentTime); // C6 note
      
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.4, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 1.2);
    } catch (e) {
      console.error("Audio playback/creation failed", e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/notifications");
      const data = await res.json();
      if (data.status === "success") {
        const newNotifs = data.notifications;
        setNotifications(newNotifs);
        
        // Update unread count if new alerts arrived
        if (prevCountRef.current !== null && newNotifs.length > prevCountRef.current) {
          if (!isOpenRef.current) {
            setUnreadCount(prev => prev + (newNotifs.length - prevCountRef.current));
          } else {
            // Dropdown is open, mark as read immediately
            setUnreadCount(0);
          }
        } else if (prevCountRef.current === null) {
          // Initial load, just set the badge count
          setUnreadCount(newNotifs.length);
        }
        
        prevCountRef.current = newNotifs.length;
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    playNotificationSound();
    setIsOpen(!isOpen);
    if (!isOpen) {
      // Opening clears the "unread" badge visually
      setUnreadCount(0);
    }
  };

  const handleQuickView = (consumerId) => {
    setIsOpen(false);
    navigate(`/consumer/${consumerId}`);
  };

  return (
    <div className="notification-wrapper" ref={dropdownRef}>
      <button className="bell-btn" onClick={toggleDropdown} title="Notifications">
        <FaBell />
        {unreadCount > 0 && (
          <span className="bell-badge heartbeat">{unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown slide-down">
          <div className="nd-header">
            <h4>Notifications</h4>
            <span className="nd-count">{notifications.length} New</span>
          </div>
          <div className="nd-body">
            {notifications.length === 0 ? (
              <div className="nd-empty">
                <div style={{ fontSize: '24px', marginBottom: '10px' }}>🌟</div>
                <h5 style={{ color: 'var(--text-primary)', marginBottom: '5px' }}>All Clear!</h5>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  There are no high-risk alerts right now.<br/>
                  VoltGuard AI is actively monitoring the grid.
                </p>
              </div>
            ) : (
              notifications.map((notif, idx) => (
                <div key={idx} className="nd-item">
                  <div className="nd-icon">
                    <FaExclamationTriangle />
                  </div>
                  <div className="nd-content">
                    <div className="nd-title">High Risk Detected</div>
                    <div className="nd-desc">Consumer: <strong>{notif.consumer_id}</strong> ({notif.tariff_category})</div>
                    <div className="nd-time">{new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <button className="nd-action" onClick={() => handleQuickView(notif.consumer_id)}>
                    View
                  </button>
                </div>
              ))
            )}
          </div>
          <div className="nd-footer">
            <button onClick={fetchNotifications}>↻ Refresh List</button>
          </div>
        </div>
      )}
    </div>
  );
}
