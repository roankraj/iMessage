import "./App.css";

function App() {
  return (
    <div className="container">
      <div className="sidebar">
        <h1 className="iMessage">iMessage</h1>
        <form>
          <input type="text" placeholder="Search your chats"></input>
        </form>
        <div className="contacts">
          <ul>
            <li className="contact">
              <img className="profile-pic" />
              <div className="info-text">
                <span className="username">Ronak2</span>
                <span className="previous-message">Hi, how are you ...</span>
              </div>
            </li>
            <li className="contact">
              <img className="profile-pic" />
              <div className="info-text">
                <span className="username">Rahul</span>
                <span className="previous-message">bhai you photo dai de</span>
              </div>
            </li>
            <li className="contact">
              <img className="profile-pic" />
              <div className="info-text">
                <span className="username">Didi</span>
                <span className="previous-message">kya kaar rha tha</span>
              </div>
            </li>
          </ul>
        </div>
        <div className="user">
          <div className="info">
            <img className="profile-pic" />
            <div className="info-text">
              <span className="username">Ronak</span>
              <span className="status">Online</span>
            </div>
            <ion-icon name="add-circle"></ion-icon>
          </div>
        </div>
      </div>
      <div className="main-content">
        <div className="chat-header">
          <div className="recipent">
            <img className="profile-pic" />
            <div className="info-text">
              <span className="username">Rahul</span>
              <span className="status">Typing...</span>
            </div>
          </div>
          <div className="options">
            <button className="call"></button>
            <button className="video-call"></button>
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
            <button></button>
            <form>
              <input type="text" placeholder="Type a message"></input>
            </form>
            <button></button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
