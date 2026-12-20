import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import type { SubmitEvent } from 'react';

type Message = {
  id: number;
  message: string;
  self: boolean;
};

type Contact = {
  id: number;
  username: string;
  color: string;
  messages: Message[];
};

// const contacts: Contact[] = [
//   {
//     id: 0,
//     username: 'Ronak2',
//     color: 'text-pink-400',
//     messages: [
//       { id: 1, message: 'Bhai kya kar raha hai?', self: false },
//       {
//         id: 2,
//         message: 'Kuch nahi bhai, bas laptop leke baitha hu 😂',
//         self: true,
//       },
//       {
//         id: 3,
//         message: 'Fir se coding? Thoda break bhi le liya kar.',
//         self: false,
//       },
//       {
//         id: 4,
//         message: 'Project complete karna hai bhai, deadline aa rahi hai 💀',
//         self: true,
//       },
//       { id: 5, message: 'Konsa project bana raha hai ab?', self: false },
//       { id: 6, message: 'Ek messaging app bana raha hu.', self: true },
//       {
//         id: 7,
//         message: 'WhatsApp jaisa but kuch extra features ke saath.',
//         self: true,
//       },
//       { id: 8, message: 'Are wahh! Kab launch kar raha hai?', self: false },
//       { id: 9, message: 'Pehle complete toh ho jaane de bhai 😭', self: true },
//       {
//         id: 10,
//         message: 'Hahaha, waise kal college aa raha hai?',
//         self: false,
//       },
//       {
//         id: 11,
//         message: 'Haan bhai, subah wali class attend karni padegi.',
//         self: true,
//       },
//       { id: 12, message: 'Notes le aana apne.', self: false },
//       { id: 13, message: 'Meri toh aadhi classes miss ho gayi.', self: false },
//       { id: 14, message: 'Bhai tu kab sudhrega 😂', self: true },
//       { id: 15, message: 'Jab attendance 75% ho jayegi tab 💀', self: false },
//       { id: 16, message: 'Sapne dekhna band kar aur padhai kar.', self: true },
//       { id: 17, message: 'Chal chhod, canteen chalega kal?', self: false },
//       {
//         id: 18,
//         message: 'Samosa meri taraf se nahi milega bata raha hu.',
//         self: true,
//       },
//       {
//         id: 19,
//         message: 'Koi na, chai toh pila hi sakta hai dost ko ☕',
//         self: false,
//       },
//       { id: 20, message: 'Dekhenge bhai 😂', self: true },
//       {
//         id: 21,
//         message:
//           'Waise ek baat bata, tu jo React seekh raha tha usme routing samajh aa gayi kya?',
//         self: false,
//       },
//       {
//         id: 22,
//         message: 'Haan bhai, React Router use kar raha hu.',
//         self: true,
//       },
//       {
//         id: 23,
//         message:
//           'Abhi nested routes aur protected routes implement karne hain.',
//         self: true,
//       },
//       { id: 24, message: 'Mujhe bhi seekhna hai yaar.', self: false },
//       {
//         id: 25,
//         message: 'Abhi tak toh bas components aur props tak hi pahucha hu.',
//         self: false,
//       },
//       {
//         id: 26,
//         message:
//           'Arey koi nahi, ek baar projects banana start karega na toh khud samajh aane lagega.',
//         self: true,
//       },
//       { id: 27, message: 'Documentation bhi padhte rehna.', self: true },
//       {
//         id: 28,
//         message: 'Tu ek baar apna project GitHub pe daal dena, dekhunga.',
//         self: false,
//       },
//       {
//         id: 29,
//         message: 'Haan bhai, abhi UI complete kar raha hu.',
//         self: true,
//       },
//       {
//         id: 30,
//         message:
//           'Backend aur socket integration ke baad proper README bhi likhunga.',
//         self: true,
//       },
//       {
//         id: 31,
//         message: 'Bhai itna sab kar raha hai, internship bhi dhundh le ab 😂',
//         self: false,
//       },
//       { id: 32, message: 'Wahi plan hai bhai.', self: true },
//       {
//         id: 33,
//         message: 'Pehle DSA aur projects thode strong kar leta hu.',
//         self: true,
//       },
//       {
//         id: 34,
//         message:
//           'Second year khatam hone se pehle apply karna start kar dunga.',
//         self: true,
//       },
//       {
//         id: 35,
//         message: 'Sahi hai bhai, milke preparation karenge kabhi.',
//         self: false,
//       },
//       { id: 36, message: 'Done bhai 🤝', self: true },
//     ],
//   },
//   {
//     id: 1,
//     username: 'Rahul',
//     color: 'text-white',
//     messages: [
//       { id: 1, message: 'Bhai you photo dai de 😂', self: false },
//       { id: 2, message: 'Konsi photo bhai?', self: true },
//       { id: 3, message: 'Arey jo kal fest mein li thi.', self: false },
//       { id: 4, message: 'Ruk bhai gallery mein dhundta hu.', self: true },
//       { id: 5, message: 'Jaldi bhej, status lagana hai.', self: false },
//       { id: 6, message: 'Bhai 500 photos hain, thoda time de 💀', self: true },
//       { id: 7, message: 'Itna kya photo kheechta rehta hai?', self: false },
//       { id: 8, message: 'Memories collect kar raha hu bhai 😭', self: true },
//       { id: 9, message: 'Haan haan philosopher 😂', self: false },
//       { id: 10, message: 'Mil gayi, bhej raha hu.', self: true },
//       { id: 11, message: 'Arey mast hai bhai 🔥', self: false },
//       { id: 12, message: 'Ab treat de iska.', self: true },
//       { id: 13, message: 'Photo meri hai, treat tu dega? 😂', self: false },
//       { id: 14, message: 'Dosti mein sab chalta hai bhai.', self: true },
//       { id: 15, message: 'Kal library aa raha hai kya?', self: false },
//       { id: 16, message: 'Haan, assignment complete karna hai.', self: true },
//       { id: 17, message: 'Chal fir saath mein baithenge.', self: false },
//       {
//         id: 18,
//         message:
//           'Waise bhai kal jo assignment submit karna hai uska format pata hai kya?',
//         self: false,
//       },
//       {
//         id: 19,
//         message: 'Maine group mein dekha tha but kuch samajh nahi aaya.',
//         self: false,
//       },
//       { id: 20, message: 'Haan maine dekha hai.', self: true },
//       { id: 21, message: 'Pehle cover page banana hai.', self: true },
//       {
//         id: 22,
//         message:
//           'Uske baad questions ke answers proper headings ke saath likhne hain.',
//         self: true,
//       },
//       {
//         id: 23,
//         message: 'Bhai mereko toh abhi start bhi karna hai 😂',
//         self: false,
//       },
//       {
//         id: 24,
//         message: 'Aur tu bol raha hai format bhi bana liya.',
//         self: false,
//       },
//       {
//         id: 25,
//         message: 'Arey maine bhi abhi sirf first two questions kiye hain.',
//         self: true,
//       },
//       { id: 26, message: 'Baaki aaj raat ko karunga.', self: true },
//       {
//         id: 27,
//         message: 'Ek kaam karte hain, kal library mein milte hain.',
//         self: false,
//       },
//       { id: 28, message: 'Saath mein complete kar lenge.', self: false },
//       {
//         id: 29,
//         message: 'Waise bhi ghar pe baith ke kuch nahi ho raha.',
//         self: false,
//       },
//       { id: 30, message: 'Theek hai, 10 baje aa jaana.', self: true },
//       { id: 31, message: 'Lekin is baar late mat hona.', self: true },
//       {
//         id: 32,
//         message: 'Pichli baar aadha ghanta wait karwaya tha.',
//         self: true,
//       },
//       { id: 33, message: 'Bhai traffic tha 😭', self: false },
//       { id: 34, message: 'College ke andar traffic?', self: true },
//       { id: 35, message: 'Tu seedha hostel se uth ke aaya tha 😂', self: true },
//       {
//         id: 36,
//         message: 'Achha achha nahi hoga ab late, pakka 🤝',
//         self: false,
//       },
//       { id: 37, message: 'Chal dekhte hain.', self: true },
//       { id: 38, message: 'Aur apna laptop charger le aana.', self: true },
//       { id: 39, message: 'Mera charger roommate le gaya hai.', self: true },
//       { id: 40, message: 'Haan bhai, yaad rahega.', self: false },
//     ],
//   },
//   {
//     id: 2,
//     username: 'Didi',
//     color: 'text-green-400',
//     messages: [
//       { id: 1, message: 'Kya kaar rha tha?', self: false },
//       { id: 2, message: 'Kuch nahi didi, coding kar raha tha.', self: true },
//       { id: 3, message: 'Khana khaya ya nahi?', self: false },
//       { id: 4, message: 'Haan didi, kha liya.', self: true },
//       { id: 5, message: 'Jhoot mat bol 😂', self: false },
//       { id: 6, message: 'Arey sach mein kha liya.', self: true },
//       { id: 7, message: 'Ghar pe sab kaise hain?', self: false },
//       { id: 8, message: 'Sab badhiya hain, aap batao?', self: true },
//       { id: 9, message: 'Yahan bhi sab theek hai.', self: false },
//       { id: 10, message: 'College kaisa chal raha hai?', self: false },
//       {
//         id: 11,
//         message: 'Badhiya hai didi, bas assignments bahut hain 😭',
//         self: true,
//       },
//       { id: 12, message: 'Padhai pe bhi dhyan diya kar.', self: false },
//       { id: 13, message: 'Haan didi, sab manage ho raha hai 😂', self: true },
//       { id: 14, message: 'Weekend pe ghar aa raha hai?', self: false },
//       { id: 15, message: 'Abhi toh plan nahi hai didi.', self: true },
//       { id: 16, message: 'Achha, apna dhyan rakhna.', self: false },
//       { id: 17, message: 'Ji didi ❤️', self: true },
//       {
//         id: 18,
//         message:
//           'Waise didi, college mein abhi exams aur project submissions dono chal rahe hain.',
//         self: true,
//       },
//       { id: 19, message: 'Toh thoda busy rahunga iss week.', self: true },
//       {
//         id: 20,
//         message: 'Haan koi baat nahi, bas apna khayal rakha kar.',
//         self: false,
//       },
//       { id: 21, message: 'Time pe khana kha lena.', self: false },
//       { id: 22, message: 'Aur raat bhar jagna mat.', self: false },
//       {
//         id: 23,
//         message: 'Haan didi, try kar raha hu routine maintain karne ka.',
//         self: true,
//       },
//       {
//         id: 24,
//         message: 'Lekin kabhi kabhi project ka kaam late ho jaata hai.',
//         self: true,
//       },
//       {
//         id: 25,
//         message: 'Project important hai lekin health bhi important hai.',
//         self: false,
//       },
//       {
//         id: 26,
//         message: 'Har cheez ke liye time manage karna seekh.',
//         self: false,
//       },
//       { id: 27, message: 'Bilkul didi, aap tension mat lo.', self: true },
//       {
//         id: 28,
//         message: 'Waise ghar pe sabko mera namaste bol dena.',
//         self: true,
//       },
//       { id: 29, message: 'Haan sabko bol dungi.', self: false },
//       {
//         id: 30,
//         message: 'Mummy bhi pooch rahi thi tere baare mein.',
//         self: false,
//       },
//       { id: 31, message: 'Achha, unko bolna sab badhiya hai.', self: true },
//       {
//         id: 32,
//         message:
//           'Main weekend pe call kar lunga aur thoda detail mein baat karunga.',
//         self: true,
//       },
//       {
//         id: 33,
//         message: 'Theek hai, aur paise khatam ho rahe ho toh bata dena.',
//         self: false,
//       },
//       {
//         id: 34,
//         message: 'Khud se manage karne ke chakkar mein bhooka mat rehna.',
//         self: false,
//       },
//       { id: 35, message: 'Arey nahi didi, abhi toh hain.', self: true },
//       { id: 36, message: 'Zarurat padegi toh bata dunga.', self: true },
//       { id: 37, message: 'Aap bas apna dhyan rakho.', self: true },
//       {
//         id: 38,
//         message: 'Achha baba, ab jaa aur padhai kar 😂❤️',
//         self: false,
//       },
//       { id: 39, message: 'Ji madam, good night ❤️', self: true },
//     ],
//   },
// ];

function App() {
  const [showAddPopup, setShowAddPopup] = useState<boolean>(false);
  // const [currContact, setCurrContact] = useState<number>(0);
  const [contactSearch, setContactSearch] = useState<string>('');
  const [typing, setTyping] = useState<boolean>(false);
  const [text, setText] = useState<string>('');
  // const [currMessages, setCurrMessages] = useState<Message[]>(
  //   contacts[0].messages,
  // );

  // modals
  const [modal, setModal] = useState<boolean>(false);
  const [createJoinGroupModal, setCreateJoinGroupModal] =
    useState<boolean>(false);
  const [createGroupModal, setCreateGroupModal] = useState<boolean>(false);
  const [joinGroupModal, setJoinGroupModal] = useState<boolean>(false);
  const [addFriendModal, setAddFriendModal] = useState<boolean>(false);
  const [createPermaGroupModal, setCreatePermaGroupModal] =
    useState<boolean>(false);
  const [createTempGroupModal, setCreateTempGroupModal] =
    useState<boolean>(false);

  // Socket.io
  // const socketRef = useRef<Socket | null>(null);
  // const currContactRef = useRef(currContact);

  // useEffect(() => {
  //   currContactRef.current = currContact;
  // }, [currContact]);

  // useEffect(() => {
  //   const socket = io('http://localhost:3000');
  //   socketRef.current = socket;

  //   socket.on('message', (msg: string) => {
  //     const nextId: number =
  //       (contacts[currContactRef.current].messages.at(-1)?.id ?? 0) + 1;
  //     const newMessage: Message = {
  //       id: nextId,
  //       message: msg,
  //       self: true,
  //     };

  //     contacts[currContactRef.current].messages.push(newMessage);
  //     setCurrMessages((prev) => [...prev, newMessage]);
  //   });

  //   return () => {
  //     socket.off('message');
  //     socket.disconnect();
  //   };
  // }, []);

  // const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
  //   e.preventDefault();
  //   if (!text.trim()) return;
  //   socketRef.current?.emit('message', text);
  //   setText('');
  // };

  // const chatsContainerRef = useRef<HTMLUListElement>(null);

  // useLayoutEffect(() => {
  //   const el = chatsContainerRef.current;
  //   if (!el) return;

  //   el.scrollTop = el.scrollHeight;
  // }, [currContact]);

  // useLayoutEffect(() => {
  //   const el = chatsContainerRef.current;
  //   if (!el) return;

  //   el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  // }, [currMessages]);

  const [selected, setSelected] = useState<number>(0);

  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0 relative">
      <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-104 border-r border-(--gray-6)">
        <div className="text-6xl font-semibold py-5 pl-9 h-fit">iMessage</div>
        <ul className="mt-10 flex flex-col ml-9 text-3xl gap-5">
          <li>
            <button
              onClick={() => setSelected(0)}
              className={`flex items-center w-[90%] gap-9 hover:cursor-pointer p-3 rounded-2xl ${selected == 0 ? 'bg-[#6128c4]' : 'hover:bg-(--gray-3)'}`}
            >
              <ion-icon name="log-in" className=" text-6xl"></ion-icon>
              <span>Login</span>
            </button>
          </li>
          <li>
            <button
              onClick={() => setSelected(1)}
              className={`flex items-center w-[90%] gap-9 hover:cursor-pointer p-3 rounded-2xl ${selected == 1 ? 'bg-[#6128c4]' : 'hover:bg-(--gray-3)'}`}
            >
              <ion-icon name="time" className="text-6xl"></ion-icon>
              <span>Group</span>
            </button>
          </li>
        </ul>
        {/* <form className="bg-(--gray-1) mx-8 mt-5 mb-8 flex items-center gap-2 py-3 px-4 rounded-full text-(--gray-4)">
          <ion-icon name="search-outline" className="text-3xl"></ion-icon>
          <input
            type="text"
            placeholder="Search your contacts"
            onChange={(e) => setContactSearch(e.target.value)}
            className="text-2xl text-white flex-1 outline-none border-none"
          ></input>
        </form> */}
        {/* <ul className="flex-1 flex flex-col gap-4">
           <AnimatePresence mode="popLayout">
            {contacts.map(
              (contact) =>
                contact.username.toLowerCase().startsWith(contactSearch) && (
                  <motion.li
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    key={contact.id}
                    onClick={() => setCurrContact(contact.id)}
                    className={`flex items-center gap-4 p-2 ml-7 mr-5 rounded-2xl hover:cursor-pointer ${contact.id === currContact ? 'bg-[#5858a9]' : 'hover:bg-(--gray-1)'}`}
                  >
                    <ion-icon
                      name="person-circle"
                      className={`text-7xl shrink-0 ${contact.color}`}
                    ></ion-icon>

                    <div className="flex flex-col min-w-0">
                      <span className="text-2xl">{contact.username}</span>
                      <span className="text-lg font-extralight truncate">
                        {contact.messages.findLast((m) => !m.self)?.message ??
                          ''}
                      </span>
                    </div>
                  </motion.li>
                ),
            )}
          </AnimatePresence>
        </ul> */}
        {/* <div className="ml-9 mr-9 my-7 py-2 px-3 flex items-center gap-4 rounded-2xl bg-(--gray-2) relative">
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
                <button
                  className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center relative group"
                  onClick={() => {
                    setModal(true);
                    setCreateJoinGroupModal(true);
                    setShowAddPopup(false);
                  }}
                >
                  <span className="absolute bottom-6 left-9 px-2 py-1 whitespace-nowrap hidden group-hover:block text-sm bg-black text-white border-gray-400 rounded-full border z-20">
                    Create/ Join a group
                  </span>
                  <ion-icon name="people"></ion-icon>
                </button>
                <button
                  onClick={() => {
                    setModal(true);
                    setAddFriendModal(true);
                    setShowAddPopup(false);
                  }}
                  className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center relative group"
                >
                  <ion-icon name="person-add"></ion-icon>
                  <span className="absolute bottom-6 left-9 px-2 py-1 whitespace-nowrap hidden group-hover:block text-sm bg-black text-white border-gray-400 rounded-full border z-20">
                    Add a friend
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div> */}
      </div>
      <div className="flex-1 relative flex flex-col min-w-0 min-h-0">
        {/* <div className="bg-(--bg-dark) border-b border-(--gray-6) flex items-center p-4 pl-7">
          <div className="flex items-center flex-1 gap-5">
            <button
              className={`text-5xl hover:cursor-pointer ${contacts[currContact].color}`}
            >
              <ion-icon name="person-circle"></ion-icon>
            </button>
            <div className="flex flex-col justify-center">
              <span className="text-2xl hover:underline hover:cursor-pointer">
                {contacts[currContact].username}
              </span>

              <motion.span
                animate={{ opacity: typing ? 1 : 0, y: typing ? 0 : 2 }}
                transition={{ duration: 0.3 }}
                className="text-lg font-light"
              >
                Typing...
              </motion.span>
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
        </div> */}
        {/* <ul
          ref={chatsContainerRef}
          className="flex-1 overflow-y-auto pb-32 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent"
        >
          {contacts[currContact].messages.map((message) => (
            <li
              key={message.id}
              className={`flex mx-6 my-2 ${message.self ? 'justify-end' : ''}`}
            >
              <div
                className={`text-2xl text-black rounded-2xl p-2 px-4 max-w-[45%] ${message.self ? 'bg-purple-500 rounded-tr-none' : 'bg-white rounded-tl-none'}`}
              >
                {message.message}
              </div>
            </li>
          ))}
          {typing && (
            <li className="flex mx-6 my-2">
              <div className="p-2 px-4 bg-transparent">
                <div className="loader"></div>
              </div>
            </li>
          )}
        </ul> */}
        {/* <div className="flex items-center w-[80%] bg-(--gray-3) rounded-full p-5 py-4 absolute bottom-10 left-1/2 -translate-x-1/2 text-2xl text-[#eeeeee]">
          <motion.button
            whileHover={{ scale: 1.15 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center hover:cursor-pointer text-3xl"
          >
            <ion-icon name="add-outline"></ion-icon>
          </motion.button>
          <form className="flex-1 ml-4">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              type="text"
              placeholder="Type a message"
              className="border-none outline-none w-full"
            ></input>
          </form>
          <motion.button
            whileHover={{ scale: 1.15 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center hover:cursor-pointer text-3xl"
          >
            <ion-icon name="mic-outline"></ion-icon>
          </motion.button>
        </div> */}
        {selected == 0 && (
          <div className="m-auto flex flex-col gap-9 w-[38%]">
            <h1 className="font-medium text-4xl mb-1">Login to your account</h1>
            <form className="text-2xl flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label>Email</label>
                <input
                  type="email"
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                  placeholder="email@example.com"
                ></input>
              </div>
              <div className="flex flex-col gap-2">
                <label>Password</label>
                <input
                  type="password"
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                ></input>
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button className="bg-[#001DDA] rounded-xl p-3 w-full hover:cursor-pointer hover:brightness-110">
                  Login
                </button>
                <div>
                  <span>Don't have a account ?</span>
                  <a
                    href="#"
                    className="text-red-600 hover:cursor-pointer hover:underline ml-2"
                  >
                    Signup
                  </a>
                </div>
              </div>
            </form>
            <div className="flex justify-between items-center gap-2">
              <div className="bg-gray-400 w-full h-0.5"></div>
              <span className="text-gray-400 uppercase text-md">OR</span>
              <div className="bg-gray-400 w-full h-0.5"></div>
            </div>
            <div>
              <button className="w-full text-center bg-(--gray-3) rounded-xl p-3 text-2xl hover:cursor-pointer hover:bg-[#444444]">
                Log in with Google
              </button>
            </div>
          </div>
        )}
        {selected == 1 && <div></div>};
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full bg-black/75 backdrop-blur-sm absolute flex items-center justify-center"
          >
            <AnimatePresence mode="popLayout">
              {createJoinGroupModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-(--bg) border border-(--gray-2) p-15 pb-11 rounded-3xl w-[35%] relative"
                >
                  <button
                    onClick={() => {
                      setModal(false);
                      setCreateJoinGroupModal(false);
                    }}
                    className="text-5xl absolute top-1 right-2 rotate-45 hover:cursor-pointer text-[#999999]"
                  >
                    <ion-icon name="add-outline"></ion-icon>
                  </button>
                  <div className="flex flex-col gap-8">
                    <button
                      onClick={() => {
                        setCreateJoinGroupModal(false);
                        setJoinGroupModal(true);
                      }}
                      className="flex items-center gap-10 text-left bg-[#222222] p-10 py-6 pl-7 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
                    >
                      <ion-icon
                        name="enter-outline"
                        className="text-8xl text-[#777777]"
                      ></ion-icon>
                      <div className="flex flex-col gap-2">
                        <span className="text-4xl">Join Group</span>
                        <span className="text-lg">Join a group with code</span>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setCreateJoinGroupModal(false);
                        setCreateGroupModal(true);
                      }}
                      className="flex items-center gap-6 text-left bg-[#222222] p-10 py-6 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
                    >
                      <ion-icon
                        name="create-outline"
                        className="text-8xl text-[#777777]"
                      ></ion-icon>
                      <div className="flex flex-col gap-2">
                        <span className="text-4xl">Create Group</span>
                        <span className="text-lg">
                          Create a permanent or temporary group
                        </span>
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              {createGroupModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pb-11 rounded-3xl w-[35%] relative"
                >
                  <button
                    onClick={() => {
                      setCreateGroupModal(false);
                      setModal(false);
                    }}
                    className="text-5xl absolute top-1 right-2 rotate-45 hover:cursor-pointer text-[#999999]"
                  >
                    <ion-icon name="add-outline"></ion-icon>
                  </button>
                  <div className="flex flex-col gap-8">
                    <button
                      onClick={() => {
                        setCreateGroupModal(false);
                        setCreatePermaGroupModal(true);
                      }}
                      className="flex items-center gap-6 text-left bg-[#222222] p-10 py-6 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
                    >
                      <ion-icon
                        name="people-circle-outline"
                        className="text-8xl text-[#777777]"
                      ></ion-icon>
                      <div className="flex flex-col gap-2">
                        <span className="text-4xl">Permanent Group</span>
                        <span className="text-lg">
                          A normal group to chat with people
                        </span>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setCreateGroupModal(false);
                        setCreateTempGroupModal(true);
                      }}
                      className="flex items-center gap-6 text-left bg-[#222222] p-10 py-6 rounded-2xl hover:cursor-pointer hover:bg-[rgb(80,80,163,0.4)] border-2 border-transparent hover:border-[#42429C]"
                    >
                      <ion-icon
                        name="time-outline"
                        className="text-8xl text-[#777777]"
                      ></ion-icon>
                      <div className="flex flex-col gap-2">
                        <span className="text-4xl">Temporary Group</span>
                        <span className="text-lg">
                          Will be deleted after everyone disconnects
                        </span>
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              {createPermaGroupModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
                >
                  <span className="text-3xl">
                    Please enter the name of the group
                  </span>
                  <form
                    onSubmit={(e) => e.preventDefault()}
                    className="text-3xl flex flex-col gap-6"
                  >
                    <input
                      placeholder="Group Name"
                      className="border border-(--gray-3) w-full p-5 py-4 rounded-xl"
                    ></input>
                    <div className="ml-auto flex items-center text-2xl gap-4">
                      <button
                        onClick={() => {
                          setCreatePermaGroupModal(false);
                          setModal(false);
                        }}
                        type="button"
                        className="bg-[#222222] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#1e1e1e]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-[#3030E2] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#2323a5]"
                      >
                        Next
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              {createTempGroupModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
                >
                  <span className="text-3xl">
                    Please enter the safe code of the group
                  </span>
                  <form
                    onSubmit={(e) => e.preventDefault()}
                    className="text-3xl flex flex-col gap-6"
                  >
                    <input
                      placeholder="Group Code"
                      className="border border-(--gray-3) w-full p-5 py-4 rounded-xl"
                    ></input>
                    <div className="ml-auto flex items-center text-2xl gap-4">
                      <button
                        onClick={() => {
                          setCreateTempGroupModal(false);
                          setModal(false);
                        }}
                        type="button"
                        className="bg-[#222222] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#1e1e1e]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-[#3030E2] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#2323a5]"
                      >
                        Next
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              {joinGroupModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
                >
                  <span className="text-3xl">
                    Please enter the code to join a group
                  </span>
                  <form
                    onSubmit={(e) => e.preventDefault()}
                    className="text-3xl flex flex-col gap-6"
                  >
                    <input
                      placeholder="Group Code"
                      className="border border-(--gray-3) w-full p-5 py-4 rounded-xl"
                    ></input>
                    <div className="ml-auto flex items-center text-2xl gap-4">
                      <button
                        onClick={() => {
                          setJoinGroupModal(false);
                          setModal(false);
                        }}
                        type="button"
                        className="bg-[#222222] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#1e1e1e]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-[#3030E2] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#2323a5]"
                      >
                        Next
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              {addFriendModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-(--bg) border border-(--gray-2) rounded-2xll p-15 pt-12 py-11 rounded-3xl w-[35%] flex flex-col gap-6"
                >
                  <span className="text-3xl">
                    Please enter the code to send your friend request
                  </span>
                  <form
                    onSubmit={(e) => e.preventDefault()}
                    className="text-3xl flex flex-col gap-6"
                  >
                    <input
                      placeholder="User Code"
                      className="border border-(--gray-3) w-full p-5 py-4 rounded-xl"
                    ></input>
                    <div className="ml-auto flex items-center text-2xl gap-4">
                      <button
                        onClick={() => {
                          setAddFriendModal(false);
                          setModal(false);
                        }}
                        type="button"
                        className="bg-[#222222] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#1e1e1e]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-[#3030E2] p-2 px-5 rounded-lg hover:cursor-pointer hover:bg-[#2323a5]"
                      >
                        Next
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
