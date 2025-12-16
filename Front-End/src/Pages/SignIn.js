import React from "react";
import axios from "axios";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./SIgnIn.css";
import LogIn from "./LogIn";
import myphoto from "./Rectangle 8 (1).png";

function SignIn() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const auth = localStorage.getItem("user");
    if (auth) {
      navigate("/");
    }
  });

  const Submit = async () => {
    console.log(name, email, password);
    // e.preventDefault();
    axios
      .post("https://recipe-hub-tawny.vercel.app/Register", { name, email, password })
      .then((result) => {
        console.log(result);
        localStorage.setItem("user", JSON.stringify(result));
        // navigate("/")
        window.location.reload("/");
      })
      .catch((err) => console.log(err));
  };
 
  return (
    <>
      <div className="frame0">
        <div className="signInContainer0">
          {/* <h1>Register</h1> */}
          <form action="Log In " method="post" className="signForm0">
            <br></br>
            <h1>SIGN UP</h1>

            {/* <p>User Name</p> */}
            {/* <br></br> */}

            <input
              type="name"
              name="name"
              placeholder="Name"
              value={name}
              required
              id="name"
              onChange={(e) => setName(e.target.value)}
            ></input>

            {/* <p>E-mail</p> */}
            <input
              type="email"
              name="email"
              placeholder="E-mail"
              required
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            ></input>

            {/* <p>Password</p> */}
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={password}
              required
              id="password"
              pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$"
              onChange={(e) => setPassword(e.target.value)}
            ></input>

            {/* <br></br> */}
            <br></br>
            <button type="button" onClick={Submit}>
              Sign In
            </button>
            <div className="">
              <p>
                Already have an Account?
                <Link to="/LogIn" element={<LogIn />}>
                  Log In
                </Link>
              </p>
            </div>
          </form>
          <div className="signImg0">
            <img src={myphoto} alt="img" />
          </div>
        </div>
      </div>
    </>
  );
}

export default SignIn;
