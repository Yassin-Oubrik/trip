import HotelCardItem from './HotelCardItem'

function Hotels({ trip }) {
    const hotels = trip?.tripData?.hotel_options || [];

    return (
        <div>
            <h2 className='font-bold text-xl mt-5'>Hotels and Riads</h2>
            <div className='grid grid-cols-2 md:grid-cols-3 xl-grid-cols-4 gap-5'>
                {hotels.map((hotel, index) => (
                    <HotelCardItem key={`${hotel?.name || 'hotel'}-${index}`} hotel={hotel} />
                ))}
            </div>
            {hotels.length === 0 && (
                <p className='text-gray-500 mt-4'>No hotels found for this trip yet.</p>
            )}
        </div>
    )
}

export default Hotels