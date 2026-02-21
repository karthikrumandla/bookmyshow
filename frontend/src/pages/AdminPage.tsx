import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { movieApi, theaterApi } from '@/services/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'movies' | 'theaters'>('movies')
  const queryClient = useQueryClient()

  const { data: movies } = useQuery({
    queryKey: ['admin-movies'],
    queryFn: () => movieApi.getAll({ limit: 100 }),
  })

  const { data: theaters } = useQuery({
    queryKey: ['admin-theaters'],
    queryFn: () => theaterApi.getAll({ limit: 100 }),
  })

  const moviesList = movies?.data?.data || movies?.data || [];
  const theatersList = theaters?.data?.data || theaters?.data || [];

  const deleteMovie = useMutation({
    mutationFn: (id: string) => movieApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-movies'] }),
  })

  const deleteTheater = useMutation({
    mutationFn: (id: string) => theaterApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-theaters'] }),
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="flex gap-4 mb-8">
        <Button
          variant={activeTab === 'movies' ? 'default' : 'outline'}
          onClick={() => setActiveTab('movies')}
        >
          Movies
        </Button>
        <Button
          variant={activeTab === 'theaters' ? 'default' : 'outline'}
          onClick={() => setActiveTab('theaters')}
        >
          Theaters
        </Button>
      </div>

      {activeTab === 'movies' && (
        <Card>
          <CardHeader>
            <CardTitle>Manage Movies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Title</th>
                    <th className="text-left p-2">Language</th>
                    <th className="text-left p-2">Genre</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {moviesList.map((movie: any) => (
                    <tr key={movie.id} className="border-b">
                      <td className="p-2">{movie.title}</td>
                      <td className="p-2">{movie.language}</td>
                      <td className="p-2">{movie.genre}</td>
                      <td className="p-2">{movie.status}</td>
                      <td className="p-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteMovie.mutate(movie.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'theaters' && (
        <Card>
          <CardHeader>
            <CardTitle>Manage Theaters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">City</th>
                    <th className="text-left p-2">State</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {theatersList.map((theater: any) => (
                    <tr key={theater.id} className="border-b">
                      <td className="p-2">{theater.name}</td>
                      <td className="p-2">{theater.city}</td>
                      <td className="p-2">{theater.state}</td>
                      <td className="p-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteTheater.mutate(theater.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

import api from '@/services/api'
