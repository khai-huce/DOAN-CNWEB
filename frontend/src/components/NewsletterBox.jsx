import React, { useState } from 'react'
import SubscribePopup from './SubscribePopup'

const NewsletterBox = () => {
  const [showPopup, setShowPopup] = useState(false)
  const [email, setEmail] = useState('')

  const onSubmitHandler = (e) => {
    e.preventDefault()

    if (!email) return
    setShowPopup(true)
  }

  return (
    <>
      <div className='text-center px-4'>
        <p className='text-2xl font-medium text-gray-800'>
          Subscribe now & get discount
        </p>

        <p className='text-gray-400 mt-3 text-sm'>
          Receive exclusive discount codes 🎁
        </p>

        <form
          onSubmit={onSubmitHandler}
          className='w-full sm:w-1/2 flex items-center gap-3 mx-auto my-6 border rounded pl-3'
        >
          <input
            className='w-full outline-none text-sm'
            type="email"
            placeholder='Enter your email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type='submit'
            className='bg-black text-white text-xs px-8 py-4'
          >
            SUBSCRIBE
          </button>
        </form>
      </div>

      <SubscribePopup
        show={showPopup}
        email={email}
        onClose={() => setShowPopup(false)}
      />
    </>
  )
}

export default NewsletterBox
