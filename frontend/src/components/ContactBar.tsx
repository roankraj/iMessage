import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useErrorSuccess } from '../context/ErrorSuccessContext';
import { useState, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';

import { socket } from '../socket';
import { API_URL } from '../config';

interface props {
  currContact: number;
  group: boolean;
  currGroup: number;
  setCurrContact: Dispatch<SetStateAction<number>>;
  setCurrGroup: Dispatch<SetStateAction<number>>;
}

function ContactBar({
  currContact,
  group,
  currGroup,
  setCurrContact,
  setCurrGroup,
}: props) {
  const { user, setUser } = useAuth();
  const [dropdown, setDropdown] = useState<boolean>(false);
  const [processing, setProcessing] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const showErrorSuccess = useErrorSuccess();

  if (!user) return <div className="text-black">...</div>;

  const handleLeaveGroup = () => {
    if (currGroup === -1) return;
    setProcessing(true);

    const groupId = user.groups[currGroup]._id;

    fetch(`${API_URL}/api/groups/leave/${groupId}`, {
      method: 'PATCH',
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) {
          showErrorSuccess('Something went wrong', 'bg-red-700');
          return;
        }

        setUser((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            groups: prev.groups.filter((group) => group._id !== groupId),
          };
        });

        socket.emit('leave-room', {
          id: groupId,
          group: true,
        });

        setCurrGroup(-1);
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'))
      .finally(() => setProcessing(false));
  };

  const handleDeleteContact = () => {
    if (currContact === -1) return;
    setProcessing(true);

    const contactId = user.contacts[currContact]._id;

    fetch(`${API_URL}/api/users/contacts/`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contactId }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => null);

          showErrorSuccess(
            data?.message || 'Something went wrong',
            'bg-red-700',
          );

          return;
        }

        setCurrContact(-1);

        setUser((prev) => {
          if (!prev) return prev;

          return {
            ...prev,
            contacts: prev.contacts.filter(
              (contact) => contact._id !== contactId,
            ),
          };
        });

        socket.emit('leave-room', {
          id: contactId,
          group: false,
        });
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'))
      .finally(() => setProcessing(false));
  };

  const handleUploadGroupPic = (file: File) => {
    if (currGroup === -1) return;

    const groupId = user.groups[currGroup]._id;
    setProcessing(true);

    const formData = new FormData();
    formData.append('groupPic', file);

    fetch(`${API_URL}/api/groups/group-pic/${groupId}`, {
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

          return {
            ...prev,
            groups: prev.groups.map((group) => {
              if (group._id !== groupId) return group;

              return { ...group, groupPic: data.data.groupPic };
            }),
          };
        });
      })
      .catch(() => showErrorSuccess('Something went wrong', 'bg-red-700'))
      .finally(() => setProcessing(false));
  };

  return (
    <div className="bg-(--bg-dark) border-b border-(--gray-6) flex items-center p-4 pl-7">
      <div className="flex items-center flex-1 gap-5">
        <div className={`text-5xl flex items-center justify-center`}>
          <img
            className="size-13 rounded-full"
            alt=""
            src={
              group
                ? currGroup !== -1 && user.groups[currGroup]?.groupPic?.url
                  ? user.groups[currGroup]?.groupPic?.url
                  : 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20512%20512%22%20class%3D%22ionicon%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M256%2048C141.31%2048%2048%20141.31%2048%20256s93.31%20208%20208%20208%20208-93.31%20208-208S370.69%2048%20256%2048m-50.22%20116.82C218.45%20151.39%20236.28%20144%20256%20144s37.39%207.44%2050.11%2020.94c12.89%2013.68%2019.16%2032.06%2017.68%2051.82C320.83%20256%20290.43%20288%20256%20288s-64.89-32-67.79-71.25c-1.47-19.92%204.79-38.36%2017.57-51.93M256%20432a175.5%20175.5%200%200%201-126-53.22%20122.9%20122.9%200%200%201%2035.14-33.44C190.63%20329%20222.89%20320%20256%20320s65.37%209%2090.83%2025.34A122.9%20122.9%200%200%201%20382%20378.78%20175.45%20175.45%200%200%201%20256%20432%22%2F%3E%3C%2Fsvg%3E'
                : currContact !== -1 &&
                    user.contacts[currContact]?.profilePic?.url
                  ? user.contacts[currContact].profilePic.url
                  : 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20512%20512%22%20class%3D%22ionicon%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M256%2048C141.31%2048%2048%20141.31%2048%20256s93.31%20208%20208%20208%20208-93.31%20208-208S370.69%2048%20256%2048m-50.22%20116.82C218.45%20151.39%20236.28%20144%20256%20144s37.39%207.44%2050.11%2020.94c12.89%2013.68%2019.16%2032.06%2017.68%2051.82C320.83%20256%20290.43%20288%20256%20288s-64.89-32-67.79-71.25c-1.47-19.92%204.79-38.36%2017.57-51.93M256%20432a175.5%20175.5%200%200%201-126-53.22%20122.9%20122.9%200%200%201%2035.14-33.44C190.63%20329%20222.89%20320%20256%20320s65.37%209%2090.83%2025.34A122.9%20122.9%200%200%201%20382%20378.78%20175.45%20175.45%200%200%201%20256%20432%22%2F%3E%3C%2Fsvg%3E'
            }
          />
        </div>
        <div className="flex flex-col justify-center">
          <span className="text-3xl hover:underline hover:cursor-pointer">
            {group
              ? user.groups[currGroup]?.name
              : user.contacts[currContact]?.username}
          </span>

          {/* <motion.span
                  animate={{ opacity: typing ? 1 : 0, y: typing ? 0 : 2 }}
                  transition={{ duration: 0.3 }}
                  className="text-lg font-light"
                >
                  Typing...
                </motion.span> */}
        </div>
      </div>
      <ul className="flex text-3xl items-center gap-9 relative">
        {/* <motion.button
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center hover:cursor-pointer relative"
        >
          <ion-icon aria-hidden="true" name="call-outline"></ion-icon>
          <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.15)] rounded-full w-14 h-14"></div>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center hover:cursor-pointer relative"
        >
          <ion-icon aria-hidden="true" name="videocam-outline"></ion-icon>
          <div className="absolute bg-transparent hover:bg-[rgba(255,255,355,0.15)] rounded-full w-14 h-14"></div>
        </motion.button> */}
        <li role="none">
          <button
            // type="button"
            aria-haspopup="menu"
            aria-label="more-options"
            aria-expanded={dropdown}
            aria-controls="more-options-menu"
            onClick={() => setDropdown(!dropdown)}
            className="flex items-center justify-center hover:cursor-pointer relative"
          >
            <ion-icon aria-hidden="true" name="ellipsis-vertical"></ion-icon>
            <motion.div
              whileTap={{ scale: 0.95 }}
              tabIndex={-1}
              className={`absolute ${dropdown ? 'bg-[rgba(255,255,355,0.15)]' : 'hover:bg-[rgba(255,255,355,0.15)] bg-transparent'} rounded-full w-14 h-14`}
            ></motion.div>
          </button>
        </li>
      </ul>

      <AnimatePresence>
        {group && dropdown && (
          <motion.ul
            id="more-options-menu"
            role="menu"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{ willChange: 'transform' }}
            className="absolute flex flex-col gap-5 text-2xl right-5 top-18 bg-[#1B1B1B] border border-[#333333] p-6 py-5 rounded-2xl"
          >
            {/* <li>
              <button className="flex gap-5 items-center hover:cursor-pointer w-full relative">
                <div className="shrink-0 text-3xl flex items-center justify-center">
                  <ion-icon aria-hidden="true"name="link-outline"></ion-icon>
                </div>
                <span>Invite link</span>
                <div className="hover:bg-[rgba(256,256,256,0.09)] rounded-xl absolute w-[120%] h-[160%] top-1/2 right-1/2 translate-x-1/2 -translate-y-1/2"></div>
              </button>
            </li>
            <li>
              <button className="flex gap-5 items-center hover:cursor-pointer w-full relative">
                <div className="shrink-0 text-3xl flex items-center justify-center">
                  <ion-icon aria-hidden="true"name="person-add-outline"></ion-icon>
                </div>
                <span>Add member</span>
                <div className="hover:bg-[rgba(256,256,256,0.09)] rounded-xl absolute w-[120%] h-[160%] top-1/2 right-1/2 translate-x-1/2 -translate-y-1/2"></div>
              </button>
            </li> */}
            <li role="none">
              <button
                role="menuitem"
                type="button"
                onClick={handleLeaveGroup}
                disabled={processing}
                className="flex gap-5 items-center hover:cursor-pointer w-full relative"
              >
                <div className="shrink-0 text-3xl flex items-center justify-center">
                  <ion-icon aria-hidden="true" name="enter-outline"></ion-icon>
                </div>
                <span>Leave group</span>
                <div className="hover:bg-[rgba(256,256,256,0.09)] rounded-xl absolute w-[120%] h-[160%] top-1/2 right-1/2 translate-x-1/2 -translate-y-1/2"></div>
              </button>
            </li>
            <li role="none" className={processing ? 'text-gray-500' : ''}>
              <form role="none">
                <input
                  ref={inputRef}
                  className="hidden"
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadGroupPic(file);

                    e.target.value = '';
                  }}
                />
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex gap-5 items-center hover:cursor-pointer w-full relative"
                >
                  <div className="shrink-0 text-3xl flex items-center justify-center">
                    <ion-icon
                      aria-hidden="true"
                      name="camera-outline"
                    ></ion-icon>
                  </div>
                  <span>Add group photo</span>
                  <div className="hover:bg-[rgba(256,256,256,0.09)] rounded-xl absolute w-[120%] h-[160%] top-1/2 right-1/2 translate-x-1/2 -translate-y-1/2"></div>
                </button>
              </form>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!group && dropdown && (
          <motion.ul
            id="more-options-menu"
            role="menu"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{ willChange: 'transform' }}
            className="absolute flex flex-col gap-5 text-2xl right-5 top-18 bg-[#1B1B1B] border border-[#333333] p-6 py-5 rounded-2xl"
          >
            <li role="none">
              <button
                type="button"
                onClick={handleDeleteContact}
                className="text-red-500 flex gap-5 items-center hover:cursor-pointer w-full relative"
              >
                <div className="shrink-0 text-3xl flex items-center justify-center">
                  <ion-icon aria-hidden="true" name="trash-outline"></ion-icon>
                </div>
                <span>Delete contact</span>
                <div className="hover:bg-[rgba(256,256,256,0.09)] rounded-xl absolute w-[120%] h-[160%] top-1/2 right-1/2 translate-x-1/2 -translate-y-1/2"></div>
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ContactBar;
