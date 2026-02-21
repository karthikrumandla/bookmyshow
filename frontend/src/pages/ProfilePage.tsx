import { useQuery } from '@tanstack/react-query'
import { bookingApi } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import { Link, useNavigate } from 'react-router-dom'
import { Ticket, X } from 'lucide-react'

export default function ProfilePage() {
  const navigate = useNavigate()
  
  const { data: bookings } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => bookingApi.getUserBookings(),
  })

  const handleCancel = async (id: string) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      await bookingApi.cancelBooking(id)
      window.location.reload()
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Bookings</h1>

      {bookings?.data?.length === 0 ? (
        <div className="text-center py-12">
          <Ticket className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">No bookings yet</p>
          <Link to="/movies">
            <Button>Browse Movies</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings?.data?.map((booking: any) => (
            <Card key={booking.id}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="font-semibold text-lg">{booking.show?.movie?.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                        booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <p>{booking.show?.theater?.name}, {booking.show?.screen?.name}</p>
                      <p>{format(new Date(booking.show?.startTime), 'MMM d, yyyy h:mm a')}</p>
                      <p className="mt-2">
                        Seats: {booking.seats?.map((s: any) => s.seat?.seatNumber).join(', ')}
                      </p>
                      <p className="font-semibold mt-2">₹{booking.totalAmount}</p>
                      <p className="text-xs mt-1">Booking Ref: {booking.bookingRef}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {booking.status === 'PENDING' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => navigate(`/booking/${booking.showId}`)}
                        >
                          Pay Now
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCancel(booking.id)}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                      </>
                    )}
                    {booking.status === 'CONFIRMED' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancel(booking.id)}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Cancel Booking
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
