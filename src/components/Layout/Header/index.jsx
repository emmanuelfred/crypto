import { Link } from "react-router-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { headerData } from "../Header/Navigation/menuData";
import Logo from "./Logo";
import HeaderLink from "../Header/Navigation/HeaderLink";
import MobileHeaderLink from "../Header/Navigation/MobileHeaderLink";
import Signin from "@/components/Auth/SignIn";
import SignUp from "@/components/Auth/SignUp";
import { X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const locationKey = useLocation().key;
  const { user, status, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    await logout();
    navigate("/");
  };

  const [navbarOpen, setNavbarOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);

  const navbarRef = useRef(null);
  const signInRef = useRef(null);
  const signUpRef = useRef(null);
  const mobileMenuRef = useRef(null);

  // Close the menu and dialogs after following a link.
  useEffect(() => {
    setNavbarOpen(false);
    setIsSignInOpen(false);
    setIsSignUpOpen(false);
  }, [locationKey]);

  const handleScroll = () => {
    setSticky(window.scrollY >= 80);
  };

  const handleClickOutside = (event) => {
    if (signInRef.current && !signInRef.current.contains(event.target)) {
      setIsSignInOpen(false);
    }
    if (signUpRef.current && !signUpRef.current.contains(event.target)) {
      setIsSignUpOpen(false);
    }
    if (
      mobileMenuRef.current &&
      !mobileMenuRef.current.contains(event.target) &&
      navbarOpen
    ) {
      setNavbarOpen(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [navbarOpen, isSignInOpen, isSignUpOpen]);

  useEffect(() => {
    if (isSignInOpen || isSignUpOpen || navbarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    // Leaving for the dashboard removes the header: unlock scrolling.
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSignInOpen, isSignUpOpen, navbarOpen]);

  return (
    <header
      className={`fixed top-0 z-40 w-full pb-5 transition-all duration-300 ${
        sticky ? " shadow-lg bg-darkmode pt-5" : "shadow-none md:pt-14 pt-5"
      }`}
    >
      <div className="lg:py-0 py-2">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md flex items-center justify-between px-4">
          <Logo />
          <nav className="hidden lg:flex flex-grow items-center gap-5 xl:gap-8 justify-center">
            {headerData.map((item, index) => (
              <HeaderLink key={index} item={item} />
            ))}
          </nav>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="hidden lg:block whitespace-nowrap bg-primary text-darkmode hover:bg-transparent hover:text-primary border border-primary px-4 py-2 rounded-lg"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="hidden lg:block whitespace-nowrap bg-transparent text-primary border hover:bg-primary border-primary hover:text-darkmode px-4 py-2 rounded-lg"
                >
                  Sign out
                </button>
              </>
            ) : (
              status !== "loading" && (
                <>
                  <Link
                    to="#"
                    className="hidden lg:block whitespace-nowrap bg-transparent text-primary border hover:bg-primary border-primary hover:text-darkmode px-4 py-2 rounded-lg"
                    onClick={(event) => {
                      event.preventDefault();
                      setIsSignInOpen(true);
                    }}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="#"
                    className="hidden lg:block whitespace-nowrap bg-primary text-darkmode hover:bg-transparent hover:text-primary border border-primary px-4 py-2 rounded-lg"
                    onClick={(event) => {
                      event.preventDefault();
                      setIsSignUpOpen(true);
                    }}
                  >
                    Sign Up
                  </Link>
                </>
              )
            )}
            {!user && isSignInOpen && (
              <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div
                  ref={signInRef}
                  className="relative mx-auto max-h-[92vh] w-full max-w-md overflow-y-auto rounded-lg px-8 pt-14 pb-8 text-center bg-dark_grey bg-opacity-90 backdrop-blur-md"
                >
                  <button
                    onClick={() => setIsSignInOpen(false)}
                    className="absolute top-0 right-0 mr-8 mt-8"
                    aria-label="Close Sign In Modal"
                  >
                    <X className="h-6 w-6 text-white hover:text-primary" />
                  </button>
                  <Signin />
                </div>
              </div>
            )}
            {!user && isSignUpOpen && (
              <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div
                  ref={signUpRef}
                  className="relative mx-auto max-h-[92vh] w-full max-w-md overflow-y-auto rounded-lg bg-dark_grey bg-opacity-90 backdrop-blur-md px-8 pt-14 pb-8 text-center"
                >
                  <button
                    onClick={() => setIsSignUpOpen(false)}
                    className="absolute top-0 right-0 mr-8 mt-8"
                    aria-label="Close Sign Up Modal"
                  >
                    <X className="h-6 w-6 text-white hover:text-primary" />
                  </button>
                  <SignUp />
                </div>
              </div>
            )}
            <button
              onClick={() => setNavbarOpen(!navbarOpen)}
              className="block lg:hidden p-2 rounded-lg"
              aria-label="Toggle mobile menu"
            >
              <span className="block w-6 h-0.5 bg-white"></span>
              <span className="block w-6 h-0.5 bg-white mt-1.5"></span>
              <span className="block w-6 h-0.5 bg-white mt-1.5"></span>
            </button>
          </div>
        </div>
        {navbarOpen && (
          <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 z-40" />
        )}
        <div
          ref={mobileMenuRef}
          className={`lg:hidden fixed top-0 right-0 h-full w-full bg-darkmode shadow-lg transform transition-transform duration-300 max-w-xs ${
            navbarOpen ? "translate-x-0" : "translate-x-full"
          } z-50`}
        >
          <div className="flex items-center justify-between p-4">
            <Logo />

            {/*  */}
            <button
              onClick={() => setNavbarOpen(false)}
              className="bg-[url('/images/closed.svg')] bg-no-repeat bg-contain w-5 h-5 absolute top-0 right-0 mr-8 mt-8 dark:invert"
              aria-label="Close menu Modal"
            ></button>
          </div>
          <nav className="flex flex-col items-start p-4">
            {headerData.map((item, index) => (
              <MobileHeaderLink
                key={index}
                item={item}
                onNavigate={() => setNavbarOpen(false)}
              />
            ))}
            <div className="mt-4 flex flex-col space-y-4 w-full">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="bg-primary text-darkmode px-4 py-2 rounded-lg text-center"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setNavbarOpen(false);
                      signOut();
                    }}
                    className="bg-transparent border border-primary text-primary px-4 py-2 rounded-lg text-center hover:bg-primary hover:text-darkmode"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                status !== "loading" && (
                  <>
                    <Link
                      to="#"
                      className="bg-transparent border border-primary text-primary px-4 py-2 rounded-lg text-center hover:bg-primary hover:text-darkmode"
                      onClick={(event) => {
                        event.preventDefault();
                        setIsSignInOpen(true);
                        setNavbarOpen(false);
                      }}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="#"
                      className="bg-primary text-darkmode px-4 py-2 rounded-lg text-center"
                      onClick={(event) => {
                        event.preventDefault();
                        setIsSignUpOpen(true);
                        setNavbarOpen(false);
                      }}
                    >
                      Sign Up
                    </Link>
                  </>
                )
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
