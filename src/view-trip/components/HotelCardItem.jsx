import React from 'react'
import { Link } from 'react-router-dom'
import { getMoroccoImageByText } from '@/service/moroccoData';
import { CircleDollarSign, MapPin, Star } from 'lucide-react';

function HotelCardItem({ hotel }) {
    if (!hotel) {
        return null;
    }

    const photoUrl = hotel?.image_url || getMoroccoImageByText(hotel?.name);

    return (
        <Link to={'https://www.google.com/maps/search/?api=1&query=' + hotel?.name + "," + hotel?.address} target='_blank'>

            <div className='glass-panel hover:scale-[1.02] transition-all cursor-pointer mt-5 mb-8 p-2'>
                <img src={photoUrl} className='rounded-xl h-[180px] w-full object-cover' />
                <div className='my-2'>
                    <h2 className='font-medium'>{hotel?.name}</h2>
                    <h2 className='text-xs text-gray-500 flex items-center gap-1'><MapPin className='h-3 w-3' />{hotel?.address}</h2>
                    <h2 className='text-sm flex items-center gap-1'><CircleDollarSign className='h-3 w-3' />{hotel?.price}</h2>
                    <h2 className='text-sm flex items-center gap-1'><Star className='h-3 w-3' />{hotel?.rating}</h2>

                </div>
            </div></Link>
    )
}

export default HotelCardItem