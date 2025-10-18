import React, { useEffect, useState } from 'react'
import { useUser, useAuth } from '@clerk/clerk-react'
import axios from 'axios'
import { Heart } from 'lucide-react'
import toast from 'react-hot-toast'

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL

const Community = () => {
  const [creations, setCreations] = useState([])
  const { user } = useUser()
  const [loading, setLoading] = useState(true)
  const { getToken } = useAuth()

  // ✅ Fetch published creations
  const fetchCreations = async () => {
    try {
      const { data } = await axios.get('api/user/get-published-creations', {
        headers: {
          Authorization: `Bearer ${await getToken()}`,
        },
      })

      if (data.success) {
        setCreations(data.creations || [])
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  // ✅ Like toggle function
  const imageLikeToggle = async (id) => {
    try {
      const { data } = await axios.post(
        'api/user/toggle-like-creations',
        { id },
        {
          headers: {
            Authorization: `Bearer ${await getToken()}`,
          },
        }
      )

      if (data.success) {
        toast.success(data.message)
        await fetchCreations()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    if (user) {
      fetchCreations()
    }
  }, [user])

  return (
    <div className="flex-1 h-full flex flex-col gap-4 p-6">
      <h2 className="text-xl font-semibold mb-2">Community Creations</h2>

      <div className="bg-white h-full w-full rounded-xl overflow-y-scroll p-4">
        {loading ? (
          <p className="text-center text-gray-500">Loading...</p>
        ) : creations.length === 0 ? (
          <p className="text-center text-gray-500">No creations found</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {creations.map((item, index) => (
              <div
                key={index}
                className="relative group rounded-lg overflow-hidden"
              >
                <img
                  src={item.content}
                  alt=""
                  className="w-full h-64 object-cover"
                />
                <div
                  className="absolute inset-0 flex flex-col justify-end p-3
                 bg-gradient-to-t from-black/80 to-transparent opacity-0 
                 group-hover:opacity-100 transition-opacity"
                >
                  <p className="text-sm text-white mb-2">{item.prompt}</p>
                  <div className="flex items-center justify-end gap-1 text-white">
                    <p>{item.likes?.length || 0}</p>
                    <Heart
                      onClick={() => imageLikeToggle(item.id)}
                      className={`min-w-5 h-5 hover:scale-110 cursor-pointer transition-transform ${
                        item.likes?.includes(user?.id)
                          ? 'fill-red-500 text-red-600'
                          : 'text-white'
                      }`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Community
