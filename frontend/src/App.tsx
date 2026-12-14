const contacts = [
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

function App() {
  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0">
      <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-104">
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
        <div className="ml-9 mr-9 my-7 py-2 px-3 flex items-center gap-4 rounded-2xl bg-(--gray-2)">
          <ion-icon
            name="person-circle"
            className="text-6xl text-purple-500 hover:text-purple-400 hover:cursor-pointer"
          ></ion-icon>
          <div className="flex-1 flex flex-col">
            <span className="text-2xl">Ronak</span>
            <span className="text-md font-light">Online</span>
          </div>
          <ion-icon
            name="add-circle"
            className="text-4xl text-(--gray-5) hover:text-gray-400 hover:cursor-pointer"
          ></ion-icon>
        </div>
      </div>
      <div className="flex-1">
        <div className="chat-header">
          <div className="recipent">
            <img className="profile-pic" />
            <div className="info-text">
              <span className="username">Rahul</span>
              <span className="status">Typing...</span>
            </div>
          </div>
          <div className="options">
            <button className="call">
              <ion-icon name="call-outline"></ion-icon>
            </button>
            <button className="video-call">
              <ion-icon name="videocam-outline"></ion-icon>
            </button>
            <button className="more-options"></button>
          </div>
        </div>
        <div className="main-screen">
          <div className="chats">
            <ul>
              <li>
                <img></img>
                <div></div>
              </li>
            </ul>
          </div>
          <div className="typebar">
            <button>
              <ion-icon name="add-outline"></ion-icon>
            </button>
            <form>
              <input type="text" placeholder="Type a message"></input>
            </form>
            <button>
              <ion-icon name="mic-outline"></ion-icon>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
