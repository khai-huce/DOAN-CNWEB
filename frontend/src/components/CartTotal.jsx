import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title';

const CartTotal = () => {
    

    const {currency, delivery_fee, getCartAmount, discountAmount} = useContext(ShopContext);
    

  return (
    <div className='w-full'>
        <div className='text-2xl'>
            <Title text1={'CART'} text2={'TOTALS'}/>
        </div>

        <div className='flex flex-col gap-2 mt-2 text-sm'>
            <div className='flex justify-between '>
                <p>Subtotal</p>
                <p>{getCartAmount()} {currency}</p>
            </div>
            <hr />
            <div className='flex justify-between'>
                <p>Shipping Fee</p>
                <p>{delivery_fee} {currency}</p>
            </div>
            <hr />
            { discountAmount > 0 &&
                <>
                    <div className='flex justify-between text-green-600'>
                        <p>Discount</p>
                        <p>- {discountAmount} {currency}</p>
                    </div>
                    <hr />
                </>
            }

            <div className='flex justify-between'>
                <p>Total</p>
                <b>{getCartAmount() === 0 ? 0 :getCartAmount()+ delivery_fee - discountAmount}{currency}</b>

            </div>

        </div>

    </div>
  )
}

export default CartTotal