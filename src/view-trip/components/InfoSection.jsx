import React from 'react'
import { getMoroccoImageByText } from '@/service/moroccoData'
import { CalendarDays, Users, Wallet } from 'lucide-react';

function InfoSection({ trip }) {
    if (!trip) {
        return null;
    }

    const selection = trip?.userSelection || {};
    const destination = trip?.userSelection?.location || trip?.destination || '';
    const photoUrl = getMoroccoImageByText(destination);
    
    return (
        <div>
            <img src={photoUrl} alt="img" className='h-[340px] w-full object-cover rounded-xl shadow-xl' />
            <div>
                <div className='my-5 flex flex-col gap-2'>
                    <h2 className='font-bold text-2xl'>{destination}</h2>
                    <div className='flex flex-wrap gap-3'>
                        <h2 className='flex items-center gap-2 p-1 px-3 bg-gray-200/70 dark:bg-white/10 rounded-full text-gray-500 text-xs md:text-md '><CalendarDays className='h-4 w-4' />{selection?.noOfDays || "-"} Day</h2>
                        <h2 className='flex items-center gap-2 p-1 px-3 bg-gray-200/70 dark:bg-white/10 rounded-full text-gray-500 text-xs md:text-md'><Wallet className='h-4 w-4' />{selection?.budget || "-"} Budget</h2>
                        <h2 className='flex items-center gap-2 p-1 px-3 bg-gray-200/70 dark:bg-white/10 rounded-full text-gray-500 text-xs md:text-md'><Users className='h-4 w-4' />Travelers: {selection?.traveler || "-"}</h2>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default InfoSection