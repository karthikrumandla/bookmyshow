import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { movieApi, theaterApi } from '@/services/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, Star, Calendar, MapPin } from 'lucide-react'
import { format } from 'date-fns'
import { useState } from 'react'

export default function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [selectedCity, setSelectedCity] = useState('Mumbai')

  const { data: movie, isLoading } = useQuery({
    queryKey: ['movie', id],
    queryFn: () => movieApi.getById(id!),
    enabled: !!id,
  })

  const { data: theaters } = useQuery({
    queryKey: ['theaters', id, selectedCity],
    queryFn: () => theaterApi.getWithShows(id!, selectedCity),
    enabled: !!id,
  })

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const movieData = movie?.data

  return (
    <div>
      <div className="relative h-[50vh] min-h-[400px]">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <img
          src={movieData?.backdropUrl || movieData?.posterUrl || 'https://via.placeholder.com/1200x600'}
          alt={movieData?.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="w-48 flex-shrink-0 hidden md:block">
                <img
                  src={movieData?.posterUrl || 'https://via.placeholder.com/300x450'}
                  alt={movieData?.title}
                  className="w-full rounded-lg shadow-lg"
                />
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">{movieData?.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{movieData?.duration} min</span>
                  </div>
                  {movieData?.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span>{movieData?.rating}/10</span>
                    </div>
                  )}
                  <span>{movieData?.language}</span>
                  <span>{movieData?.genre}</span>
                  <span>{format(new Date(movieData?.releaseDate), 'MMM d, yyyy')}</span>
                </div>
                <p className="text-muted-foreground max-w-2xl">{movieData?.description}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Select City</h2>
          <div className="flex flex-wrap gap-2">
            {['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Kochi'].map((city) => (
              <Button
                key={city}
                variant={selectedCity === city ? 'default' : 'outline'}
                onClick={() => setSelectedCity(city)}
              >
                {city}
              </Button>
            ))}
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-4">Theaters & Showtimes</h2>
        {theaters?.data?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No theaters available in {selectedCity}
          </div>
        ) : (
          <div className="space-y-4">
            {theaters?.data?.map((theater: any) => (
              <Card key={theater.id}>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-2">{theater.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <MapPin className="h-4 w-4" />
                    <span>{theater.address}, {theater.city}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {theater.shows?.filter((s: any) => new Date(s.startTime) > new Date()).map((show: any) => (
                      <Link key={show.id} to={`/booking/${show.id}`}>
                        <Button variant="outline" size="sm">
                          {format(new Date(show.startTime), 'h:mm a')}
                        </Button>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
