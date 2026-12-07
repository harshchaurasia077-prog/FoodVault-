import {Construction} from 'lucide-react'
import {Empty} from '../components/ui'
export default ({title,phase})=><div className="space-y-5"><h1 className="text-2xl font-bold">{title}</h1><Empty icon={Construction} title="Planned" text={`This page is built in ${phase}.`}/></div>
