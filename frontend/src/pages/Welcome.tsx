import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';

import { useErrorSuccess } from '../context/ErrorSuccessContext';
import { API_URL } from '../config';

function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}

interface UserForm {
  username?: string;
  email: string;
  password: string;
}

function Welcome({
  API,
  onLogin,
}: {
  API: string;
  onLogin: () => Promise<void>;
}) {
  const [selected, setSelected] = useState<number>(0);
  const [passHidden, setPassHidden] = useState<boolean>(true);

  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);

  const showErrorSuccess = useErrorSuccess();

  const navigate = useNavigate();

  function login() {
    setLoading(true);

    const user: UserForm = {
      email: email,
      password: password,
    };

    fetch(`${API}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(user),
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

        await onLogin();
        navigate('/', { replace: true });
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'))
      .finally(() => {
        setLoading(false);
      });
  }

  function signup() {
    setLoading(true);

    const user: UserForm = {
      username: username,
      email: email,
      password: password,
    };

    fetch(`${API}/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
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

        setSelected(3);
      })
      .catch(() => showErrorSuccess('Cannot reach the server', 'bg-red-700'))
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <div className="bg-(--bg) w-full h-screen flex min-w-0 relative">
      <div className="bg-(--bg-dark) flex flex-col w-1/4 min-w-104 border-r border-(--gray-6)">
        <h1 className="text-6xl font-semibold py-5 pl-9 h-fit">iMessage</h1>
        <nav>
          <ul className="mt-10 flex flex-col ml-9 text-3xl gap-5">
            <li>
              <button
                type="button"
                aria-current={selected === 0 ? 'page' : undefined}
                aria-label="login"
                onClick={() => {
                  setSelected(0);
                  setPassHidden(true);
                }}
                className={`flex items-center w-[90%] gap-9 hover:cursor-pointer p-3 rounded-2xl ${selected == 0 ? 'bg-[#6128c4]' : 'hover:bg-(--gray-3)'}`}
              >
                <ion-icon
                  name={selected === 0 ? 'log-in' : 'log-in-outline'}
                  className="text-6xl"
                ></ion-icon>
                <span>Login</span>
              </button>
            </li>
            <li role="none">
              <button
                type="button"
                aria-current={selected === 1 ? 'page' : undefined}
                aria-label="join group"
                onClick={() => {
                  setSelected(1);
                  setPassHidden(true);
                }}
                className={`flex items-center w-[90%] gap-9 hover:cursor-pointer p-3 rounded-2xl ${selected == 1 ? 'bg-[#6128c4]' : 'hover:bg-(--gray-3)'}`}
              >
                <ion-icon
                  name={selected === 1 ? 'time' : 'time-outline'}
                  className="text-6xl"
                ></ion-icon>
                <span>Group</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {selected == 0 && (
          <div className="m-auto flex flex-col gap-9 w-[38%]">
            <h1 className="font-medium text-4xl mb-1">Login to your account</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                login();
              }}
              className="text-2xl flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <label htmlFor="login-email-input">Email</label>
                <input
                  id="login-email-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                  placeholder="email@example.com"
                ></input>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="login-password-input">Password</label>
                <div className="flex items-center bg-(--gray-3) rounded-xl p-3 px-4">
                  <input
                    id="login-password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={passHidden ? 'password' : 'text'}
                    className="border-none outline-none w-full"
                  ></input>
                  <button
                    type="button"
                    aria-label={`${passHidden ? 'show' : 'hide'} password`}
                    onClick={() => setPassHidden(!passHidden)}
                    className="flex items-center justify-center hover:cursor-pointer text-gray-300"
                  >
                    <ion-icon
                      name={passHidden ? 'eye-off-outline' : 'eye-outline'}
                    ></ion-icon>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className={` rounded-xl p-3 w-full hover:cursor-pointer hover:brightness-110 ${loading ? 'bg-[#0016a3]' : 'bg-[#001DDA]'}`}
                >
                  {loading ? 'Please wait...' : 'Login'}
                </button>
                <div>
                  <span>Don't have a account ?</span>
                  <button
                    type="button"
                    onClick={() => setSelected(2)}
                    className="text-red-600 hover:cursor-pointer hover:text-red-400 ml-2"
                  >
                    Signup
                  </button>
                </div>
              </div>
            </form>
            <div className="flex justify-between items-center gap-2">
              <div className="bg-gray-400 w-full h-0.5"></div>
              <span className="text-gray-400 uppercase text-md">OR</span>
              <div className="bg-gray-400 w-full h-0.5"></div>
            </div>
            <div>
              <button
                onClick={() => {
                  window.location.href = `${API_URL}/api/auth/google`;
                }}
                className="w-full text-center bg-(--gray-3) rounded-xl p-3 text-2xl hover:cursor-pointer hover:bg-[#444444]"
              >
                Continue with Google
              </button>
            </div>
          </div>
        )}

        {selected === 1 && (
          <div
            aria-describedby="temp-group-info"
            className="m-auto translate-y-13 flex flex-col w-[38%] text-2xl"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
              className=" flex flex-col"
            >
              <label className="text-3xl mb-5" htmlFor="group-code-input">
                Please enter the safe code of the group
              </label>
              <div className="flex bg-(--gray-3) p-3 rounded-xl">
                <input
                  aria-describedby="temp-group-info"
                  id="group-code-input"
                  type={passHidden ? 'password' : 'text'}
                  className="border-none outline-none w-full"
                ></input>
                <button
                  type="button"
                  aria-label={`${passHidden ? 'show' : 'hide'} code`}
                  onClick={() => setPassHidden(!passHidden)}
                  className="flex items-center justify-center hover:cursor-pointer text-gray-300"
                >
                  <ion-icon
                    name={passHidden ? 'eye-off-outline' : 'eye-outline'}
                  ></ion-icon>
                </button>
              </div>
              <button
                type="submit"
                className="bg-[#3030E2] hover:cursor-pointer mt-10 hover:brightness-110 p-3 rounded-xl"
              >
                Next
              </button>
            </form>
            <div className="mt-20 flex items-start gap-4 bg-[rgba(33,39,204,0.4)] p-4 rounded-xl">
              <ion-icon
                aria-hidden="true"
                name="alert-circle-outline"
                className="w-8 h-8 shrink-0"
              ></ion-icon>
              <p id="temp-group-info">
                This is a temporary group and will be deleted after everyone
                disconnects. The safe code will be needed by users to join the
                group. No logins needed.
              </p>
            </div>
          </div>
        )}

        {selected == 2 && (
          <div className="m-auto flex flex-col gap-9 w-[38%]">
            <div className="flex flex-col gap-2">
              <h1 className="font-medium text-4xl ">Welcome to iMessage</h1>
              <span className="font-light text-xl">
                Please fill the details to create an account
              </span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                signup();
              }}
              className="text-2xl flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <label htmlFor="username-input">Username</label>
                <input
                  id="username-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                ></input>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="signup-email-input">Email</label>
                <input
                  id="signup-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-none outline-none bg-(--gray-3) rounded-xl p-3 px-4"
                ></input>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="signup-password-input">Password</label>
                <div className="flex items-center bg-(--gray-3) rounded-xl p-3 px-4">
                  <input
                    id="signup-password-input"
                    type={passHidden ? 'password' : 'text'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border-none outline-none w-full"
                  ></input>
                  <button
                    type="button"
                    aria-label={`${passHidden ? 'show' : 'hide'} password`}
                    onClick={() => setPassHidden(!passHidden)}
                    className="flex items-center justify-center hover:cursor-pointer text-gray-300"
                  >
                    <ion-icon
                      name={passHidden ? 'eye-off-outline' : 'eye-outline'}
                    ></ion-icon>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-3 mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className={` rounded-xl p-3 w-full hover:cursor-pointer hover:brightness-110 ${loading ? 'bg-[#0016a3]' : 'bg-[#001DDA]'}`}
                >
                  {loading ? 'Please wait...' : 'Signup'}
                </button>
              </div>
            </form>
          </div>
        )}

        {selected == 3 && (
          <div className="m-auto flex flex-col bg-[#222222] p-9 rounded-2xl border border-(--gray-6)">
            <div className="flex flex-col items-center">
              <div className="text-9xl">
                <ion-icon aria-hidden="true" name="mail"></ion-icon>
              </div>
              <div className="flex flex-col gap-2 items-center">
                <h1
                  ref={focusOnMount}
                  tabIndex={-1}
                  aria-describedby="verify-message"
                  className="text-3xl font-medium outline-none"
                >
                  Check your email
                </h1>
                <span id="verify-message" className="text-2xl">
                  {`We sent a verification link to ${email}`}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="bg-[#001DDA] hover:brightness-110 rounded-xl p-3 text-2xl mt-12 hover:cursor-pointer"
            >
              Resend Email
            </button>
            <AnimatePresence>
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  setPassHidden(true);
                  setSelected(2);
                }}
                className="text-xl text-[#D5D5D5] hover:cursor-pointer mt-9 -mb-1"
              >
                Back to signup
              </motion.button>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

export default Welcome;
