import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingApi, theaterApi } from '@/services/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/features/auth/authStore'
import { format } from 'date-fns'
import { Loader2 } from 'lucide-react'

export default function BookingPage() {
  const { showId } = useParams<{ showId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuthStore()
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [bookingId, setBookingId] = useState<string | null>(null)

  const { data: show, isLoading: showLoading } = useQuery({
    queryKey: ['show', showId],
    queryFn: () => theaterApi.getShowsByMovie(showId!, 'Mumbai').then(res => {
      const found = res.data.find((s: any) => s.id === showId)
      return { data: found }
    }),
    enabled: !!showId,
  })

  const { data: seats } = useQuery({
    queryKey: ['seats', showId],
    queryFn: () => bookingApi.getSeatStatus(showId!),
    enabled: !!showId,
    refetchInterval: 30000,
  })

  const lockMutation = useMutation({
    mutationFn: ({ seatIds }: { seatIds: string[] }) =>
      bookingApi.lockSeats(showId!, seatIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seats', showId] })
    },
  })

  const createBookingMutation = useMutation({
    mutationFn: () => bookingApi.create({ showId: showId!, seatIds: selectedSeats }),
    onSuccess: (res) => {
      setBookingId(res.data.id)
    },
  })

  const confirmMutation = useMutation({
    mutationFn: () => bookingApi.confirmBooking(bookingId!),
    onSuccess: () => {
      alert('Booking confirmed!')
      navigate('/profile')
    },
  })

  const handleSeatClick = (seatId: string, status: string) => {
    if (status === 'BOOKED' || status === 'LOCKED') return
    
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatId))
    } else {
      setSelectedSeats([...selectedSeats, seatId])
    }
  }

  const handleLockSeats = async () => {
    if (selectedSeats.length === 0) return
    await lockMutation.mutateAsync({ seatIds: selectedSeats })
  }

  const handleBook = async () => {
    if (!isAuthenticated) {
      navigate('/auth?redirect=/booking/' + showId)
      return
    }
    await handleLockSeats()
    await createBookingMutation.mutateAsync()
  }

  const handleConfirm = async () => {
    await confirmMutation.mutateAsync()
  }

  if (showLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const showData = show?.data
  const seatsData = seats?.data || []
  
  const rows = [...new Set(seatsData.map((s: any) => s.row))].sort()
  const totalPrice = seatsData
    .filter((s: any) => selectedSeats.includes(s.id))
    .reduce((sum: number, s: any) => sum + s.price, 0)

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-8">
        <CardContent className="p-6">
          <h2 className="text-xl font-bold mb-2">{showData?.movie?.title}</h2>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>{showData?.theater?.name}</span>
            <span>{showData?.screen?.name}</span>
            <span>{showData && format(new Date(showData.startTime), 'MMM d, h:mm a')}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <div className="bg-muted p-4 rounded-lg mb-4">
            <div className="flex justify-center gap-8 mb-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-background rounded border" />
                <span>Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded" />
                <span>Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-muted-foreground/30 rounded" />
                <span>Occupied</span>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="bg-primary/20 w-48 h-8 rounded-t-lg text-center text-sm flex items-center justify-center">
                SCREEN
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {rows.map((row) => (
              <div key={row} className="flex items-center gap-2">
                <span className="w-6 text-sm text-muted-foreground">{row}</span>
                <div className="flex gap-1 flex-wrap">
                  {seatsData
                    .filter((s: any) => s.row === row)
                    .sort((a: any, b: any) => a.column - b.column)
                    .map((seat: any) => (
                      <button
                        key={seat.id}
                        disabled={seat.status === 'BOOKED' || seat.status === 'LOCKED'}
                        onClick={() => handleSeatClick(seat.id, seat.status)}
                        className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                          selectedSeats.includes(seat.id)
                            ? 'bg-primary text-primary-foreground'
                            : seat.status === 'BOOKED'
                            ? 'bg-muted-foreground/30 cursor-not-allowed'
                            : seat.status === 'LOCKED'
                            ? 'bg-yellow-500 cursor-not-allowed'
                            : seat.seatType === 'VIP'
                            ? 'bg-purple-500 text-white hover:bg-purple-600'
                            : seat.seatType === 'PREMIUM'
                            ? 'bg-blue-500 text-white hover:bg-blue-600'
                            : 'bg-background border hover:bg-primary/10'
                        }`}
                      >
                        {seat.column}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Booking Summary</h3>
              
              {selectedSeats.length > 0 ? (
                <>
                  <div className="space-y-2 mb-4">
                    {seatsData
                      .filter((s: any) => selectedSeats.includes(s.id))
                      .map((seat: any) => (
                        <div key={seat.id} className="flex justify-between text-sm">
                          <span>{seat.seatNumber} ({seat.seatType})</span>
                          <span>₹{seat.price}</span>
                        </div>
                      ))}
                  </div>
                  <div className="border-t pt-4 mb-4">
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span>₹{totalPrice}</span>
                    </div>
                  </div>

                  {!bookingId ? (
                    <Button
                      className="w-full"
                      onClick={handleBook}
                      disabled={lockMutation.isPending || createBookingMutation.isPending}
                    >
                      {(lockMutation.isPending || createBookingMutation.isPending) && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Book Now
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={handleConfirm}
                      disabled={confirmMutation.isPending}
                    >
                      {confirmMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Confirm Booking (Mock Payment)
                    </Button>
                  )}
                </>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Select seats to continue
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
