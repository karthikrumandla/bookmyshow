import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { movieApi } from '@/services/api'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Clock, Star, Search } from 'lucide-react'

const languages = ['All', 'Hindi', 'English', 'Tamil', 'Telugu', 'Malayalam', 'Kannada']
const genres = ['All', 'Action', 'Drama', 'Comedy', 'Thriller', 'Romance', 'Horror']

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [language, setLanguage] = useState(searchParams.get('language') || 'All')
  const [genre, setGenre] = useState(searchParams.get('genre') || 'All')

  const { data, isLoading } = useQuery({
    queryKey: ['movies', { language: language !== 'All' ? language : undefined, genre: genre !== 'All' ? genre : undefined, search: search || undefined }],
    queryFn: () => movieApi.getAll({
      language: language !== 'All' ? language : undefined,
      genre: genre !== 'All' ? genre : undefined,
      search: search || undefined,
    }),
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (language !== 'All') params.set('language', language)
    if (genre !== 'All') params.set('genre', genre)
    setSearchParams(params)
  }

  const moviesList = data?.data?.data || data?.data || [];
  const pagination = data?.data?.pagination || data?.pagination;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Movies</h1>

      <div className="mb-8">
        <form onSubmit={handleSearch} className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search movies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>

        <div className="flex flex-wrap gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Language</label>
            <div className="flex flex-wrap gap-2">
              {languages.map((lang) => (
                <Button
                  key={lang}
                  variant={language === lang ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setLanguage(lang)}
                >
                  {lang}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Genre</label>
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <Button
                  key={g}
                  variant={genre === g ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setGenre(g)}
                >
                  {g}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {moviesList.map((movie: any) => (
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
                    <p className="text-xs text-muted-foreground mt-1">
                      {movie.language} • {movie.genre}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {pagination && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pagination.totalPages }, (_, i) => (
                <Button
                  key={i}
                  variant={pagination.page === i + 1 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams)
                    params.set('page', String(i + 1))
                    setSearchParams(params)
                  }}
                >
                  {i + 1}
                </Button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
