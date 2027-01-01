import { motion, AnimatePresence } from 'motion/react';
import { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import type { Dispatch, SetStateAction } from 'react';

import type { RequestItem } from '../components/Friend';
import { useAuth } from '../context/AuthContext';
import { CurrStateContext } from '../pages/Home';
import { useErrorSuccess } from '../context/ErrorSuccessContext';
import { API_URL } from '../config';
import { socket } from '../socket';

interface props {
  unread: Map<string, number>;
  setUnread: Dispatch<SetStateAction<Map<string, number>>>;
  pendingRequets: RequestItem[];
}

function Sidebar({ pendingRequets, unread, setUnread }: props) {
  const { user, setUser, setLoggedin } = useAuth();
  const [showAddPopup, setShowAddPopup] = useState<boolean>(false);
  const [showProfilePopup, setShowProfilePopup] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const currStateContext = useContext(CurrStateContext);
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const navigate = useNavigate();
  const showErrorSuccess = useErrorSuccess();
  const [isOnline, setIsOnline] = useState<boolean>(socket.connected);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [socket]);

  if (!currStateContext) return null;
  const {
    group,
    setGroup,
    currContact,
    setCurrContact,
    currGroup,
    setCurrGroup,
    setIsModal,
    setCurrModal,
    currModal,
  } = currStateContext;

  if (!user) return <div className="text-black text-4xl">Not authorized</div>;

  const uploadProfilePic = (file: File) => {
    setProcessing(true);

    const formData = new FormData();
    formData.append('profilePic', file);

    fetch(`${API_URL}/api/users/profile-pic`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })
      .then(async (res) => {
        const data = await res.json();

        if (!res.ok) {
          showErrorSuccess(
            data.message || 'Something went wrong',
            'bg-red-700',
          );
          return;
        }

        setUser((prev) => {
          if (!prev) return prev;

          return { ...prev, profilePic: data.data.profilePic };
        });
      })
      .catch(() => showErrorSuccess('Something went wrong', 'bg-red-700'))
      .finally(() => setProcessing(false));
  };

  const logout = () => {
    fetch(`${API_URL}/api/users/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          showErrorSuccess(
            data && data.message ? data.message : 'Something went wrong',
            'bg-red-700',
          );

          return;
        }

        setLoggedin(false);
        setUser(null);
        navigate('/welcome', { replace: true });
      })
      .catch(() => showErrorSuccess('Something went wrong', 'bg-red-700'));
  };

  return (
    <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-84 border-r border-(--gray-6)">
      <div className="text-6xl font-semibold py-5 pl-9 h-fit">iMessage</div>

      <div className="flex pl-9 items-center text-xl mb-2 mt-1">
        <button
          type="button"
          aria-label={`Switch to ${group ? 'contacts' : 'groups'}`}
          aria-pressed={group}
          onClick={() => setGroup(!group)}
          className={` p-4 py-2 rounded-full hover:cursor-pointer hover:brightness-125 ${group ? 'bg-[rgba(97,40,196,0.9)] text-white' : 'bg-[#1f1f1f] text-[#cecece] '}`}
        >
          Groups
        </button>
      </div>

      {((!group && user.contacts.length !== 0) ||
        (group && user.groups.length !== 0)) && (
        <search className="bg-(--gray-1) mx-8 mt-5 mb-8 flex items-center gap-2 py-3 px-4 rounded-full text-(--gray-4)">
          <ion-icon
            aria-hidden="true"
            name="search-outline"
            className="text-3xl"
          ></ion-icon>

          <label
            htmlFor="search-bar"
            className="sr-only"
          >{`Search your ${group ? 'groups' : 'contacts'}`}</label>

          <input
            id="search-bar"
            type="text"
            value={search}
            placeholder={`Search your ${group ? 'groups' : 'contacts'}`}
            onChange={(e) => setSearch(e.target.value)}
            className="text-2xl text-white flex-1 outline-none border-none"
          ></input>
        </search>
      )}

      {!group && (
        <ul aria-label="contacts" className="flex-1 flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {user.contacts.map(
              (contact, index) =>
                contact.username
                  .toLowerCase()
                  .startsWith(search.toLowerCase()) && (
                  <li className="ml-7 mr-5" key={index}>
                    <motion.button
                      initial={{ opacity: 1, y: 0 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      aria-current={currContact === index ? 'true' : undefined}
                      onClick={() => {
                        setCurrContact(currContact === index ? -1 : index);
                        setUnread((prev) =>
                          new Map(prev).set(
                            [user._id, contact._id].sort().join('_'),
                            0,
                          ),
                        );
                      }}
                      className={`flex items-center w-full gap-7 p-2 rounded-2xl hover:cursor-pointer relative ${index === currContact ? 'bg-[rgba(97,40,196,0.8)]' : 'hover:bg-(--gray-1)'}`}
                    >
                      <img
                        alt=""
                        className="size-17 shrink-0 rounded-full"
                        src={`${
                          user.contacts[index].profilePic &&
                          user.contacts[index].profilePic.url
                            ? user.contacts[index].profilePic?.url
                            : 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20512%20512%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M256%2048C141.31%2048%2048%20141.31%2048%20256s93.31%20208%20208%20208%20208-93.31%20208-208S370.69%2048%20256%2048m-50.22%20116.82C218.45%20151.39%20236.28%20144%20256%20144s37.39%207.44%2050.11%2020.94c12.89%2013.68%2019.16%2032.06%2017.68%2051.82C320.83%20256%20290.43%20288%20256%20288s-64.89-32-67.79-71.25c-1.47-19.92%204.79-38.36%2017.57-51.93M256%20432a175.5%20175.5%200%200%201-126-53.22%20122.9%20122.9%200%200%201%2035.14-33.44C190.63%20329%20222.89%20320%20256%20320s65.37%209%2090.83%2025.34A122.9%20122.9%200%200%201%20382%20378.78%20175.45%20175.45%200%200%201%20256%20432%22%2F%3E%3C%2Fsvg%3E'
                        }`}
                      />

                      <div className="flex flex-1 flex-col min-w-0 items-start">
                        <span className="text-3xl">{contact.username}</span>
                        {/* <span className="text-lg font-extralight truncate">
                        {contact.messages.findLast((m) => !m.self)?.message ??
                          ''}
                      </span> */}
                      </div>
                      <AnimatePresence>
                        {(unread.get(
                          [user._id, contact._id].sort().join('_'),
                        ) || 0) > 0 && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="absolute bg-[#0000ff] right-6 top-0 translate-y-3/4 text-xl size-8 rounded-full flex items-center justify-center"
                          >
                            {unread.get(
                              [user._id, contact._id].sort().join('_'),
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </li>
                ),
            )}
          </AnimatePresence>
        </ul>
      )}

      {group && (
        <ul aria-label="groups" className="flex-1 flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {user.groups.map(
              (group, index) =>
                group.name.toLowerCase().startsWith(search.toLowerCase()) && (
                  <li className="ml-7 mr-5" key={index}>
                    <motion.button
                      type="button"
                      aria-current={currGroup === index ? 'true' : undefined}
                      initial={{ opacity: 1, y: 0 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      onClick={() => {
                        setCurrGroup(currGroup === index ? -1 : index);
                        setUnread((prev) => new Map(prev).set(group._id, 0));
                      }}
                      className={`flex items-center w-full gap-7 p-2 rounded-2xl hover:cursor-pointer relative ${index === currGroup ? 'bg-[rgba(97,40,196,0.8)]' : 'hover:bg-(--gray-1)'}`}
                    >
                      <img
                        alt=""
                        className="size-15 shrink-0 rounded-full"
                        src={`${
                          group.groupPic?.url
                            ? group.groupPic?.url
                            : 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20512%20512%22%20class%3D%22ionicon%22%20fill%3D%22%23ffffff%22%3E%3Cpath%20d%3D%22M256%2048C141.31%2048%2048%20141.31%2048%20256s93.31%20208%20208%20208%20208-93.31%20208-208S370.69%2048%20256%2048m-50.22%20116.82C218.45%20151.39%20236.28%20144%20256%20144s37.39%207.44%2050.11%2020.94c12.89%2013.68%2019.16%2032.06%2017.68%2051.82C320.83%20256%20290.43%20288%20256%20288s-64.89-32-67.79-71.25c-1.47-19.92%204.79-38.36%2017.57-51.93M256%20432a175.5%20175.5%200%200%201-126-53.22%20122.9%20122.9%200%200%201%2035.14-33.44C190.63%20329%20222.89%20320%20256%20320s65.37%209%2090.83%2025.34A122.9%20122.9%200%200%201%20382%20378.78%20175.45%20175.45%200%200%201%20256%20432%22%2F%3E%3C%2Fsvg%3E'
                        }`}
                      />

                      <div className="flex flex-col min-w-0 items-start">
                        <span className="text-3xl">{group.name}</span>
                        {/* <span className="text-lg font-extralight truncate">
                        {contact.messages.findLast((m) => !m.self)?.message ??
                          ''}
                      </span> */}
                      </div>
                      <AnimatePresence>
                        {(unread.get(group._id) || 0) > 0 && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="absolute bg-[#0000ff] right-6 top-0 translate-y-3/4 text-xl size-8 rounded-full flex items-center justify-center"
                          >
                            {unread.get(group._id)}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </li>
                ),
            )}
          </AnimatePresence>
        </ul>
      )}

      <div className="ml-9 mr-9 my-7 pr-3 flex items-center gap-4 rounded-2xl bg-(--gray-2) relative">
        <button
          type="button"
          aria-label="open profile"
          aria-haspopup="dialog"
          aria-controls="profile-dialog"
          aria-expanded={showProfilePopup}
          onClick={() => setShowProfilePopup(!showProfilePopup)}
          className="flex flex-1 gap-5 hover:cursor-pointer hover:bg-[#444] py-2 pl-3 rounded-2xl"
        >
          <img
            alt=""
            className="size-15 shrink-0 rounded-full"
            src={`${
              user.profilePic && user.profilePic.url
                ? user.profilePic?.url
                : 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20512%20512%22%20class%3D%22ionicon%22%20fill%3D%22%23c084fc%22%3E%3Cpath%20d%3D%22M256%2048C141.31%2048%2048%20141.31%2048%20256s93.31%20208%20208%20208%20208-93.31%20208-208S370.69%2048%20256%2048m-50.22%20116.82C218.45%20151.39%20236.28%20144%20256%20144s37.39%207.44%2050.11%2020.94c12.89%2013.68%2019.16%2032.06%2017.68%2051.82C320.83%20256%20290.43%20288%20256%20288s-64.89-32-67.79-71.25c-1.47-19.92%204.79-38.36%2017.57-51.93M256%20432a175.5%20175.5%200%200%201-126-53.22%20122.9%20122.9%200%200%201%2035.14-33.44C190.63%20329%20222.89%20320%20256%20320s65.37%209%2090.83%2025.34A122.9%20122.9%200%200%201%20382%20378.78%20175.45%20175.45%200%200%201%20256%20432%22%2F%3E%3C%2Fsvg%3E'
            }`}
          />

          <div className="flex-1 flex items-start flex-col truncate foucs:outline focus:outline-white hover:cursor-pointer focus:outline-2 relative">
            <span className="text-2xl">{user?.username}</span>
            <span className="text-md font-light">
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </button>
        <button
          type="button"
          aria-haspopup="menu"
          aria-label="add friends and groups"
          aria-expanded={showAddPopup}
          aria-controls="add-menu"
          className="flex items-center justify-center relative"
          onClick={() => setShowAddPopup(!showAddPopup)}
        >
          <ion-icon
            name="add-circle"
            className="text-4xl text-(--gray-5) hover:text-gray-300 hover:cursor-pointer"
          ></ion-icon>
          {pendingRequets.filter(
            (pendingRequet: RequestItem) =>
              pendingRequet.receiver.username === user.username,
          ).length !== 0 && (
            <span className="absolute bg-[#DA192A] rounded-full w-7 h-7 flex items-center justify-center -top-2 -right-3">
              {
                pendingRequets.filter(
                  (pendingRequet: RequestItem) =>
                    pendingRequet.receiver.username === user.username,
                ).length
              }
            </span>
          )}
        </button>

        <AnimatePresence mode="popLayout">
          {showProfilePopup && (
            <motion.div
              id="profile-dialog"
              role="dialog"
              aria-label="profile"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              style={{ originX: 0, originY: 1 }}
              className="absolute bg-[#333333] p-9 py-12 rounded-xl bottom-21 left-0 text-2xl flex flex-col gap-8 text-white"
            >
              <div className="flex items-center justify-center">
                <form>
                  <fieldset disabled={processing}>
                    <input
                      ref={inputRef}
                      className="hidden"
                      type="file"
                      accept="image/*"
                      capture="user"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadProfilePic(file);

                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      aria-label="change profile picture"
                      onClick={() => inputRef.current?.click()}
                      className={`size-26 hover:cursor-pointer relative ${processing ? 'brightness-55' : 'hover:brightness-55'}`}
                    >
                      <img
                        alt=""
                        className="rounded-full"
                        src={`${user.profilePic?.url ? user.profilePic?.url : 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20512%20512%22%20class%3D%22ionicon%22%20fill%3D%22%23c084fc%22%3E%3Cpath%20d%3D%22M256%2048C141.31%2048%2048%20141.31%2048%20256s93.31%20208%20208%20208%20208-93.31%20208-208S370.69%2048%20256%2048m-50.22%20116.82C218.45%20151.39%20236.28%20144%20256%20144s37.39%207.44%2050.11%2020.94c12.89%2013.68%2019.16%2032.06%2017.68%2051.82C320.83%20256%20290.43%20288%20256%20288s-64.89-32-67.79-71.25c-1.47-19.92%204.79-38.36%2017.57-51.93M256%20432a175.5%20175.5%200%200%201-126-53.22%20122.9%20122.9%200%200%201%2035.14-33.44C190.63%20329%20222.89%20320%20256%20320s65.37%209%2090.83%2025.34A122.9%20122.9%200%200%201%20382%20378.78%20175.45%20175.45%200%200%201%20256%20432%22%2F%3E%3C%2Fsvg%3E'}`}
                      />
                      {processing && (
                        <div className="spinner absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                      )}
                      <div className="flex items-center justify-center absolute -right-1 -top-1 bg-[#ffffff] text-[#000000] p-1.5 rounded-full">
                        <ion-icon aria-hidden="true" name="pencil"></ion-icon>
                      </div>
                    </button>
                  </fieldset>
                </form>
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-[#dddddd]">Username</span>
                <span>{user.username}</span>
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-[#dddddd]">Email</span>
                <span>{user.email}</span>
              </div>
              <button
                type="button"
                aria-label="logout"
                onClick={logout}
                className="absolute top-0 right-0 hover:bg-red-700 rounded-full size-10 text-2xl flex items-center justify-center hover:cursor-pointer"
              >
                <ion-icon aria-hidden="true" name="power-outline"></ion-icon>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showAddPopup && (
            <motion.ul
              id="add-menu"
              role="menu"
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="flex flex-col gap-3 absolute bottom-full right-0 text-4xl bg-(--gray-2) text-(--gray-5) p-3 mb-3 rounded-lg"
            >
              <li role="none">
                <button
                  type="button"
                  role="menuitem"
                  aria-label="add-group"
                  aria-haspopup="dialog"
                  aria-expanded={currModal === 'group'}
                  aria-controls="add-group"
                  className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center relative group"
                  onClick={() => {
                    setIsModal(true);
                    setCurrModal('group');
                    setShowAddPopup(false);
                  }}
                >
                  <span className="absolute bottom-6 left-9 px-2 py-1 whitespace-nowrap hidden group-hover:block text-sm bg-black text-white border-gray-400 rounded-full border z-20">
                    Create/ Join a group
                  </span>
                  <ion-icon aria-hidden="true" name="people"></ion-icon>
                </button>
              </li>
              <li role="none">
                <button
                  type="button"
                  role="menuitem"
                  aria-label="add-friend"
                  aria-haspopup="dialog"
                  aria-expanded={currModal === 'addFriend'}
                  aria-controls="add-friend"
                  onClick={() => {
                    setIsModal(true);
                    setCurrModal('addFriend');
                    setShowAddPopup(false);
                  }}
                  className="hover:cursor-pointer hover:text-gray-300 flex items-center justify-center relative group"
                >
                  <ion-icon aria-hidden="true" name="person-add"></ion-icon>
                  <span className="absolute bottom-6 left-9 px-2 py-1 whitespace-nowrap hidden group-hover:block text-sm bg-black text-white border-gray-400 rounded-full border z-20">
                    Add a friend
                  </span>
                  {pendingRequets.filter(
                    (pendingRequet: RequestItem) =>
                      pendingRequet.receiver.username === user.username,
                  ).length !== 0 && (
                    <span className="absolute bg-[#DA192A] rounded-full text-lg text-white w-7 h-7 flex items-center justify-center -top-2 -right-5">
                      {
                        pendingRequets.filter(
                          (pendingRequet: RequestItem) =>
                            pendingRequet.receiver.username === user.username,
                        ).length
                      }
                    </span>
                  )}
                </button>
              </li>
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Sidebar;
