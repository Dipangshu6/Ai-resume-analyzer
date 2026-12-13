import React from 'react'
import {Link} from 'react-router'

const Navbar = ({buttonText, linkTo} : {buttonText: string, linkTo: string}) => {
  return (
    <nav className='navbar'>
      <Link to="/" >
       <p className='text-2xl font-bold text-gradient'>Resumind</p>
      </Link>
      <div>
      <Link to={linkTo} className='primary-button w-fit'>
        {buttonText}
      </Link>
      </div>
    </nav>
  )
}

export default Navbar