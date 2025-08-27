'use client';

import { useState, useEffect } from 'react';
import { FiCheckCircle, FiXCircle, FiAlertTriangle, FiInfo } from 'react-icons/fi';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

class ToastManager {
  private listeners: Set<(messages: ToastMessage[]) => void> = new Set();
  private messages: ToastMessage[] = [];

  subscribe(listener: (messages: ToastMessage[]) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  show(type: ToastType, message: string) {
    const id = Date.now().toString();
    const newMessage: ToastMessage = { id, type, message };
    this.messages = [...this.messages, newMessage];
    this.notify();
    
    setTimeout(() => {
      this.messages = this.messages.filter(m => m.id !== id);
      this.notify();
    }, 3000);
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.messages));
  }
}

const toastManager = new ToastManager();

export const toast = {
  success: (message: string) => toastManager.show('success', message),
  error: (message: string) => toastManager.show('error', message),
  warning: (message: string) => toastManager.show('warning', message),
  info: (message: string) => toastManager.show('info', message),
};

export function ToastContainer() {
  const [messages, setMessages] = useState<ToastMessage[]>([]);

  useEffect(() => {
    return toastManager.subscribe(setMessages);
  }, []);

  const icons = {
    success: <FiCheckCircle className="text-xl" />,
    error: <FiXCircle className="text-xl" />,
    warning: <FiAlertTriangle className="text-xl" />,
    info: <FiInfo className="text-xl" />,
  };

  const colors = {
    success: 'from-green-500 to-emerald-600',
    error: 'from-red-500 to-red-600',
    warning: 'from-yellow-500 to-orange-600',
    info: 'from-blue-500 to-indigo-600',
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`bg-gradient-to-r ${colors[msg.type]} text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 animate-slide-up`}
        >
          {icons[msg.type]}
          <span>{msg.message}</span>
        </div>
      ))}
    </div>
  );
}