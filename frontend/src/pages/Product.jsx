import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ShopContext, } from '../context/ShopContext';
import { assets } from '../assets/assets';
import RelatedProducts from '../components/RelatedProducts';
import { toast } from 'react-toastify';


const Product = () => {

  const [reviews, setReviews] = useState([]);
  const [visibleCount, setVisibleCount] = useState(3);

  // form review
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loadingReview, setLoadingReview] = useState(false);

  const { productId } = useParams();
  const { products, currency, addToCart, backendUrl } = useContext(ShopContext);
  const [ productData, setProductData ] = useState(false);
  const [ image, setImage ] = useState('');
  const [ size, setSize] = useState('');

  const fetchProductData = async ()=>{

    products.map((item)=>{

      if (item._id === productId) {
        setProductData(item);
        setImage(item.image[0]);
        setReviews(item.reviews || []);
        return null;
      }
    })

  }

  const submitReview = async () => {
    if (!comment) return alert('Please write a comment');
  
    try {
      setLoadingReview(true);
  
      const res = await fetch(backendUrl + '/api/review/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: localStorage.getItem('token')
        },
        body: JSON.stringify({
          productId,
          rating,
          comment
        })
      });
  
      const data = await res.json();
  
      if (!data.success) {
       toast.error(data.message);
        return;
      }
  
      // REALTIME UPDATE
      
      setReviews(prev => [data.review, ...prev]);
      setComment('');
      setRating(5);
  
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingReview(false);
    }
  };

  useEffect (()=>{
    fetchProductData();
  },[productId, products])

  return productData ? (
    <div className='border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100'>
      {/* Dữ liệu sản phẩm*/}
      <div className='flex gap-12 sm:gap-12 flex-col sm:flex-row'>

        {/*Ảnh sản phẩm*/}
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full'>
            {
              productData.image.map((item, index)=>(
                <img onClick={()=>setImage(item)} src={item} key={index} className='w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer'alt="" />

              ))
            }
          </div>
          <div className='w-full sm:w-[80%]'>
            <img className='w-full h-auto' src={image} alt="" />

          </div>
        </div>
        {/* Thông tin sản phẩm */}
        <div className='flex-1'>
          <h1 className='font-medium text-2xl mt-2'>{productData.name}</h1>
          <div className='flex items-center gap-1 mt-2'>
          {[...Array(5)].map((_, i) => (
            <img
            key={i}
            src={
              i < Math.round(productData.averageRating)
                ? assets.star_icon
                : assets.star_dull_icon
            }
            className='w-4'
            alt=""/>
          ))}
          <p className='pl-2'>({productData.totalReviews} reviews)</p>
          </div>
          <p className='mt-5 text-3xl font-medium'>{productData.price}{currency}</p>
          <p className='mt-5 text-gray-500 md:w-4/5'>{productData.description}</p>
          <div className='flex flex-col gap-4 my-8'>
            <p>Sellect Size</p>
            <div className='flex gap-2'>
              {productData.sizes.map((item, index)=>(
                <button onClick={()=>setSize(item)} className={`border py-2 px-4 bg-gray-100 ${item === size ? 'border-orange-500' : ''}`} key={index} >{item}</button>
              ))}
            </div>
          </div>
          <button onClick={()=>addToCart(productData._id,size)} className='bg-black text-white px-8 py-3 text-sm active:bg-gray-700'>ADD TO CART</button>
          <hr className='mt-8 sm:w-4/5' />
          <div className='text:sm text-gray-500 mt-5 flex flex-col gap-1'>
            <p>100% Original product.</p>
            <p>Cash on delivery is available on this product.</p>
            <p>Easy return and exchange policy within 7 days.</p>

          </div>
        </div>
      </div>

      {/* Description và Reviews */}
      <div className='mt-20'>
        <h2 className='text-2xl font-medium mb-4'>Reviews ({productData.totalReviews})</h2>

  {/* LIST REVIEW */}
  {reviews.slice(0, visibleCount).map((r, i) => (
    <div key={i} className='border-b py-4'>
      <div className='flex items-center gap-2'>
        <p className='font-medium'>{r.name}</p>
        <div className='flex'>
          {[...Array(5)].map((_, idx) => (
            <img
              key={idx}
              src={idx < r.rating ? assets.star_icon : assets.star_dull_icon}
              className='w-3'
              alt=""
            />
          ))}
        </div>
      </div>
      <p className='text-gray-600 text-sm mt-1'>{r.comment}</p>
      <p className='text-xs text-gray-400 mt-1'>
        {new Date(r.createdAt).toLocaleDateString()}
      </p>
    </div>
  ))}

  {/* LOAD MORE */}
  {visibleCount < reviews.length && (
    <button
      onClick={() => setVisibleCount(v => v + 3)}
      className='mt-4 text-sm text-blue-600'
    >
      Load more reviews
    </button>
  )}
</div>

{/* ADD REVIEW */}
<div className='mt-10'>
  <h3 className='font-medium mb-2'>Write a review</h3>

  {/* STAR INPUT */}
  <div className='flex gap-1 mb-2'>
    {[...Array(5)].map((_, i) => (
      <img
        key={i}
        src={i < rating ? assets.star_icon : assets.star_dull_icon}
        className='w-5 cursor-pointer'
        onClick={() => setRating(i + 1)}
        alt=""
      />
    ))}
  </div>

  {/* COMMENT */}
  <textarea
    value={comment}
    onChange={e => setComment(e.target.value)}
    placeholder="Write your review..."
    className='w-full border p-2 text-sm'
  />

  <button
    disabled={loadingReview}
    onClick={submitReview}
    className='mt-3 bg-black text-white px-4 py-2 text-sm'
  >
    {loadingReview ? 'Submitting...' : 'Submit Review'}
  </button>
</div>
     

      {/* Hiển thị các sản phẩm liên quan*/}

      <RelatedProducts category={productData.category} subCategory={productData.subCategory} />

    </div>
  ) : <div className='opacity-0'></div>
}

export default Product