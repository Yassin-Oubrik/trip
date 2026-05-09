import PlaceCardItem from './PlaceCardItem'

function PlacesToVisit({trip}) {
  const itinerary = trip?.tripData?.itinerary || [];

  return (
    <div>
        <h2 className='font-bold text-xl'>Activities and places to visit</h2>
        <div>
            {itinerary.map((item,index)=>(
                <div className='mt-5' key={`${item?.day || 'day'}-${index}`}>
                    <h2 className='font-bold text-lg'>{item.day}</h2>
                    <div className='grid md:grid-cols-2 gap-5'>
                    {(item?.plan || []).map((place, index)=> (
                        <div className='my-2' key={`${place?.place || 'place'}-${index}`}>
                            <h2 className='font-medium text-sm text-orange-600'>{place.time}</h2>
                            <PlaceCardItem place={place}/>
                        </div>
                    ))}
                    </div>
                    </div>
            ))}
        </div>
    </div>
  )
}

export default PlacesToVisit