import {notFound} from 'next/navigation'
import Runner from '../../../../scripts/template-qa/runner'
export default function Page(){if(process.env.NODE_ENV==='production')notFound();return <Runner/>}
