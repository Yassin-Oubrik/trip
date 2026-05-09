import React from 'react'
import { Link } from 'react-router-dom';
import { getMoroccoImageByText } from '@/service/moroccoData';
import { MapPin, Ticket } from 'lucide-react';

function PlaceCardItem({place}) {
  if (!place) {
    return null;
  }

  const photoUrl = place?.image_url || getMoroccoImageByText(place?.place);

  return (
    <Link to={'https://www.google.com/maps/search/?api=1&query=' +place?.place} target='_blank'>
    <div className='glass-panel rounded-xl p-3 mt-2 flex gap-5 hover:scale-[1.02] hover:shadow-md cursor-pointer transition-all'>
        <img src={photoUrl} alt="" className='w-[130px] h-[130px] rounded-xl object-cover' />
        <div>
            <h2 className='font-bold text-lg'>{place.place}</h2>
            <p className='text-sm text-gray-500'>{place.details}</p>
            <h2 className='text-xs font-medium mt-2 mb-2 flex items-center gap-1'><Ticket className='h-3 w-3' />Ticket: {place.ticket_pricing}</h2>
            <h2 className='text-xs text-muted-foreground flex items-center gap-1'><MapPin className='h-3 w-3' />Open in Maps</h2>
        </div>
    </div>
    </Link>
  )
}

export default PlaceCardItem