import React, {useState} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { instance } from '../utlis/axios'

export default function Signup() {
     const [userRegister, setUserRegister] = useState({
            username: "",
            email: "",
            password: "",
            image: ""
        })

        const navigate = useNavigate()
    
        const handleChangeInput = (e) => {
            const {name, value} = e.target
            setUserRegister({...userRegister, [name]: value})
        }
    
        const handleSubmit = async (e) => {
            e.preventDefault()

            const formData = new FormData();
            formData.append("username", userRegister.username);
            formData.append("email", userRegister.email);
            formData.append("password", userRegister.password);
            if (userRegister.image) {
            formData.append("image", userRegister.image);
            }

            const res = await instance.post('/api/user/register', formData)

            setUserRegister({
                username: "",
                email: "",
                password: ""
            })
    
            console.log(res.data);
            navigate('/')
            
        }

        
  return (
    <div>
         <div className="container-fluid vh-100 bg-black text-light">
  <div className="row h-100">
    <div className="col-12 col-md-6 d-flex flex-column justify-content-center px-5">
      <h5 className="mb-4 text-info">Signup</h5>

      <div className="mb-3">
        <input
          type="text"
          name="username"
          value={userRegister.username}
          onChange={handleChangeInput}
          id="usernameInput"
          className="form-control form-control-lg bg-dark text-light border border-secondary shadow-sm"
          placeholder="Enter your username"
          style={{ borderRadius: "10px" }}
        />
        <label className="form-label text-secondary mt-2" htmlFor="usernameInput">
          User Name
        </label>
      </div>

      <div className="mb-3">
        <input
          type="email"
          name="email"
          value={userRegister.email}
          onChange={handleChangeInput}
          id="emailInput"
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
          name="password"
          value={userRegister.password}
          onChange={handleChangeInput}
          id="passwordInput"
          className="form-control form-control-lg bg-dark text-light border border-secondary shadow-sm"
          placeholder="Enter your password"
          style={{ borderRadius: "10px" }}
        />
        <label className="form-label text-secondary mt-2" htmlFor="passwordInput">
          Password
        </label>
      </div>

      <div className="mb-3">
        <input
          type="file"
          name="image"
          id="imageInput"
          className="form-control form-control-lg bg-dark text-light border border-secondary shadow-sm"
          onChange={(e) =>
            setUserRegister({ ...userRegister, image: e.target.files[0] })
          }
          style={{ borderRadius: "10px" }}
        />
        <label className="form-label text-secondary mt-2" htmlFor="imageInput">
          Upload Profile Image
        </label>
      </div>

      <div className="text-secondary">
        <span>Back to? </span>
        <Link to={"/"} className="text-info fw-bold">
          Login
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

    <div className="col-12 col-md-6 d-none d-md-block p-0 position-relative">
      <img
        src="https://images.unsplash.com/photo-1605902711622-cfb43c4437d1?auto=format&fit=crop&w=1000&q=80"
        alt="Signup Illustration"
        className="img-fluid vh-100 w-100"
        style={{ objectFit: "cover", filter: "grayscale(80%) brightness(70%)" }}
      />
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
      ></div>
    </div>
  </div>
</div>

      
    </div>
  )
}
