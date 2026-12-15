import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';

type Contact = {
  id: number;
  username: string;
  previousMessage: string;
  color: string;
};

const contacts: Contact[] = [
  {
    id: 1,
    username: 'Ronak2',
    previousMessage: 'Hi, how are you ...',
    color: 'text-white',
  },
  {
    id: 2,
    username: 'Rahul',
    previousMessage: 'bhai you photo dai de',
    color: 'text-blue-500',
  },
  {
    id: 3,
    username: 'Didi',
    previousMessage: 'kya kaar rha tha',
    color: 'text-green-400',
  },
];

type Message = {
  id: number;
  message: string;
  self: boolean;
};

const messages: Message[] = [
  { id: 1, message: 'Bhai kya kar raha hai?', self: false },
  {
    id: 2,
    message: 'Kuch nahi bhai, bas laptop leke baitha hu 😂',
    self: true,
  },
  {
    id: 3,
    message: 'Fir se coding? Thoda break bhi le liya kar.',
    self: false,
  },
  {
    id: 4,
    message: 'Project complete karna hai bhai, deadline aa rahi hai 💀',
    self: true,
  },
  { id: 5, message: 'Konsa project bana raha hai ab?', self: false },
  {
    id: 6,
    message:
      'Ek messaging app bana raha hu, WhatsApp jaisa but kuch extra features ke saath.',
    self: true,
  },
  { id: 7, message: 'Are wahh! Kab launch kar raha hai?', self: false },
  { id: 8, message: 'Pehle complete toh ho jaane de bhai 😭', self: true },
  { id: 9, message: 'Hahaha, waise kal college aa raha hai?', self: false },
  {
    id: 10,
    message: 'Haan bhai, subah wali class attend karni padegi.',
    self: true,
  },
  {
    id: 11,
    message: 'Notes le aana apne, meri toh aadhi classes miss ho gayi.',
    self: false,
  },
  { id: 12, message: 'Bhai tu kab sudhrega 😂', self: true },
  { id: 13, message: 'Jab attendance 75% ho jayegi tab 💀', self: false },
  { id: 14, message: 'Sapne dekhna band kar aur padhai kar.', self: true },
  { id: 15, message: 'Chal chhod, canteen chalega kal?', self: false },
  {
    id: 16,
    message: 'Samosa meri taraf se nahi milega bata raha hu.',
    self: true,
  },
  {
    id: 17,
    message: 'Koi na, chai toh pila hi sakta hai dost ko ☕',
    self: false,
  },
  { id: 18, message: 'Dekhenge bhai 😂', self: true },
];

function App() {
  const [showAddPopup, setShowAddPopup] = useState<boolean>(false);

  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0">
      <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-104 border-r border-(--gray-6)">
        <div className="text-6xl font-semibold py-5 pl-9 h-fit">iMessage</div>
        <form className="bg-(--gray-1) ml-9 mr-9 my-5 flex items-center gap-2 py-2 px-3 rounded-full text-(--gray-4)">
          <ion-icon name="search-outline" className="text-3xl"></ion-icon>
          <input
            type="text"
            placeholder="Search your chats"
            className="text-2xl text-white flex-1 outline-none border-none"
          ></input>
        </form>
        <ul className="flex-1 flex flex-col gap-4">
          {contacts.map((contact) => (
            <li
              key={contact.id}
              className="flex items-center gap-4 p-2 ml-7 mr-5 rounded-2xl hover:bg-(--gray-1) hover:cursor-pointer"
            >
              <ion-icon
                name="person-circle"
                className={`text-7xl ${contact.color}`}
              ></ion-icon>

              <div className="flex flex-col">
                <span className="text-2xl">{contact.username}</span>
                <span className="text-lg font-extralight">
                  {contact.previousMessage}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <div className="ml-9 mr-9 my-7 py-2 px-3 flex items-center gap-4 rounded-2xl bg-(--gray-2) relative">
          <button className="flex items-center justify-center">
            <ion-icon
              name="person-circle"
              className="text-6xl text-purple-500 hover:text-purple-400 hover:cursor-pointer"
            ></ion-icon>
          </button>
          <div className="flex-1 flex flex-col">
            <span className="text-2xl">Ronak</span>
            <span className="text-md font-light">Online</span>
          </div>
          <button
            className="flex items-center justify-center"
            onClick={() => setShowAddPopup(!showAddPopup)}
          >
            <ion-icon
              name="add-circle"
              className="text-4xl text-(--gray-5) hover:text-gray-300 hover:cursor-pointer"
            ></ion-icon>
          </button>

          <AnimatePresence>
            {showAddPopup && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="flex flex-col gap-3 absolute bottom-full right-0 text-4xl bg-(--gray-2) text-(--gray-5) p-3 mb-3 rounded-lg"
              >
                <button className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center">
                  <ion-icon name="people"></ion-icon>
                </button>
                <button className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center">
                  <ion-icon name="person-add"></ion-icon>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex-1 relative flex flex-col min-w-0 min-h-0">
        <div className="bg-(--bg-dark) border-b border-(--gray-6) flex items-center p-4 pl-7">
          <div className="flex items-center flex-1 gap-5">
            <button className="text-5xl hover:cursor-pointer">
              <ion-icon name="person-circle" className="text-white"></ion-icon>
            </button>
            <div className="flex flex-col justify-center">
              <span className="text-2xl hover:underline hover:cursor-pointer">
                Rahul
              </span>
              <span className="text-lg font-light">Typing...</span>
            </div>
          </div>
          <div className="flex text-3xl items-center gap-8">
            <motion.button
              whileHover={{ scale: 1.15 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center hover:cursor-pointer"
            >
              <ion-icon name="call-outline"></ion-icon>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.15 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center text-4xl hover:cursor-pointer"
            >
              <ion-icon name="videocam-outline"></ion-icon>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.15 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center hover:cursor-pointer"
            >
              <ion-icon name="ellipsis-vertical"></ion-icon>
            </motion.button>
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto pb-32 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
          {messages.map((message) => (
            <li
              key={message.id}
              className={`flex items-baseline gap-3 m-5 ${message.self ? 'flex-row-reverse' : ''}`}
            >
              <button
                className={`text-4xl ${message.self ? 'text-purple-500' : 'text-white'}`}
              >
                <ion-icon name="person-circle"></ion-icon>
              </button>
              <div
                className={`text-2xl text-black rounded-2xl p-2 px-4 max-w-[45%] ${message.self ? 'bg-purple-500' : 'bg-white'}`}
              >
                {message.message}
              </div>
            </li>
          ))}
          <li className="flex items-baseline gap-3 m-5">
            <button className="text-4xl text-white">
              <ion-icon name="person-circle"></ion-icon>
            </button>
            <div className="p-2 bg-transparent">
              <div className="loader"></div>
            </div>
          </li>
        </ul>
        <div className="flex items-center w-[80%] bg-(--gray-3) rounded-full p-5 py-4 absolute bottom-10 left-1/2 -translate-x-1/2 text-2xl text-[#eeeeee]">
          <motion.button
            whileHover={{ scale: 1.15 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center hover:cursor-pointer text-3xl"
          >
            <ion-icon name="add-outline"></ion-icon>
          </motion.button>
          <form className="flex-1 ml-4">
            <input
              type="text"
              placeholder="Type a message"
              className="border-none outline-none"
            ></input>
          </form>
          <motion.button
            whileHover={{ scale: 1.15 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center hover:cursor-pointer text-3xl"
          >
            <ion-icon name="mic-outline"></ion-icon>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default App;
