import { useQuery } from '@tanstack/react-query'
import { movieApi } from '@/services/api'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, Star } from 'lucide-react'
import { format } from 'date-fns'

export default function HomePage() {
  const { data: nowShowing } = useQuery({
    queryKey: ['movies', 'now-showing'],
    queryFn: () => movieApi.getNowShowing(),
  })

  const { data: upcoming } = useQuery({
    queryKey: ['movies', 'upcoming'],
    queryFn: () => movieApi.getUpcoming(),
  })

  const nowShowingMovies = nowShowing?.data?.data || nowShowing?.data || [];
  const upcomingMovies = upcoming?.data?.data || upcoming?.data || [];

  return (
    <div>
      <section className="bg-gradient-to-r from-primary/20 to-primary/5 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Book Movie Tickets Online
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Discover and book tickets for the latest movies in your city
          </p>
          <Link to="/movies">
            <Button size="lg">Browse Movies</Button>
          </Link>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Now Showing</h2>
            <Link to="/movies?status=now_showing">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {nowShowingMovies.slice(0, 5).map((movie: any) => (
              <Link key={movie.id} to={`/movies/${movie.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-[2/3] relative">
                    <img
                      src={movie.posterUrl || 'https://via.placeholder.com/300x450'}
                      alt={movie.title}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold truncate">{movie.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      <span>{movie.duration} min</span>
                      {movie.rating && (
                        <>
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span>{movie.rating}</span>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Coming Soon</h2>
            <Link to="/movies?status=coming_soon">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {upcomingMovies.slice(0, 5).map((movie: any) => (
              <Link key={movie.id} to={`/movies/${movie.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-[2/3] relative">
                    <img
                      src={movie.posterUrl || 'https://via.placeholder.com/300x450'}
                      alt={movie.title}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold truncate">{movie.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <Calendar className="h-3 w-3" />
                      <span>{format(new Date(movie.releaseDate), 'MMM d, yyyy')}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8 text-center">Popular Cities</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Kochi'].map((city) => (
              <Link key={city} to={`/theaters?city=${city}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <h3 className="font-semibold">{city}</h3>
                    <p className="text-sm text-muted-foreground">Explore theaters</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
