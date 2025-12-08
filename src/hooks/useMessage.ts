import { createApp } from 'vue';
import MessageBox from '@/components/MessageBox.vue';

export function useMessage(msg: string, close?: () => void) {
  console.log(msg, close);
  const messageBox = createApp(MessageBox, { msg, onclick: close });
  const div = document.createElement('div');
  div.classList.add('message-box');
  document.body.appendChild(div);
  messageBox.mount(div);

  return () => {
    messageBox.unmount();
    div.remove();
  };
}
