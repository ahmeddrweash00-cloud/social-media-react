import { BeatLoader } from 'react-spinners'

export default function IsLoding() {
  return (
    <div className="flex items-center justify-center py-2" role="status" aria-label="Loading">
      <BeatLoader color="#3b82f6" size={10} margin={4} />
    </div>
  )
}
