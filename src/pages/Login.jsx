import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { instance } from '../utlis/axios'

export default function Login() {
    const [user, setUser] = useState({
        email: "",
        password: ""
    })

    const navigate = useNavigate()
    

    const handleChangeInput = (e) => {
        const {name, value} = e.target
        setUser({...user, [name]: value})
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await instance.post('/api/user/login', user)

        localStorage.setItem('user', JSON.stringify(res.data.user))
        localStorage.setItem('token', res.data.token)
        localStorage.setItem('expiresAt', res.data.expiresAt)

        setUser({
            email: "",
            password: ""
        })

        console.log(res.data);
        // navigate('/chat')
        navigate('/privateChat')
        
    }

  return (
    <>
          <div className="container-fluid vh-100 bg-black text-light">
              <div className="row h-100">
                  <div className="col-12 col-md-6 d-flex flex-column justify-content-center px-5">
                      <h5 className="mb-4 text-info">Login</h5>

                      <div className="mb-3">
                          <input
                              type="email"
                              name="email"
                              id="emailInput"
                              value={user.email}
                              onChange={handleChangeInput}
                              className="form-control form-control-lg bg-dark text-light border border-secondary shadow-sm"
                              placeholder="Enter your email"
                              style={{ borderRadius: "10px" }}
                          />
                          <label className="form-label text-secondary mt-2" htmlFor="emailInput">
                              Email Address
                          </label>
                      </div>

                      <div className="mb-3">
                          <input
                              type="password"
                              id="passwordInput"
                              name="password"
                              value={user.password}
                              onChange={handleChangeInput}
                              className="form-control form-control-lg bg-dark text-light border border-secondary shadow-sm"
                              placeholder="Enter your password"
                              style={{ borderRadius: "10px" }}
                          />
                          <label className="form-label text-secondary mt-2" htmlFor="passwordInput">
                              Password
                          </label>
                      </div>

                      <div className="text-secondary">
                          <span>Don&apos;t have an account yet? </span>
                          <Link to={"/signup"} className="text-info fw-bold">
                              Signup
                          </Link>
                      </div>

                      <button
                          onClick={handleSubmit}
                          type="button"
                          className="btn btn-info mt-3 btn-lg w-100 shadow-sm"
                          style={{ borderRadius: "50px" }}
                      >
                          Submit
                      </button>
                  </div>

                  <div className="col-12 col-md-6 d-none d-md-block p-0">
                      <img
                          src="https://images.unsplash.com/photo-1605902711622-cfb43c4437d1?auto=format&fit=crop&w=1000&q=80"
                          alt="Login Illustration"
                          className="img-fluid vh-100 w-100"
                          style={{ objectFit: "cover", filter: "grayscale(80%) brightness(70%)" }}
                      />
                  </div>
              </div>
          </div>


       
  
    </>
  )
}
