import { useEffect, useState } from 'react'
import { Social} from '../../components/social'

import { FaFacebook, FaInstagram, FaYoutube} from 'react-icons/fa'
import { db } from '../../services/firebaseConnection'
import {
    getDocs,
    collection,
    doc,
    getDoc,
} from 'firebase/firestore'

interface LinkProps {
    id: string;
    name: string;
    url: string;
    bg: string;
    color: string;
    created: number;
}
interface SocialLinksProps{
    facebook: string;
    youtube: string;
    instagram: string;
}


export function Home(){

    const [links, setLinks] = useState <LinkProps[]>([]);
    const [sociallinks, setSociallinks] = useState<SocialLinksProps>()

    useEffect(()=>{
        async function loadLinks(){
            const linksRef = collection(db, "links")

            try {
                const snapshot = await getDocs(linksRef)
                const lista = snapshot.docs.map((item)=>{
                    const data = item.data()
                    return {
                        id: item.id,
                        name: data.name ?? data.nome ?? "",
                        url: data.url ?? "",
                        bg: data.bg ?? "#121212",
                        color: data.color ?? "#f1f1f1",
                        created: data.created?.toMillis?.() ?? 0,
                    }
                }).sort((a, b) => a.created - b.created)

                setLinks(lista);
            } catch (error) {
                console.error("Erro ao carregar links:", error)
            }
        }
        loadLinks();
    },[])

    useEffect(()=>{
       async function loadSocialLinks(){
        const docRef = doc(db, "social", "link")
        try {
            const snapshot = await getDoc(docRef)
            if(snapshot.exists()){
                const data = snapshot.data()
                setSociallinks({
                    facebook: data.facebook ?? data.fecebook ?? "",
                    instagram: data.instagram ?? "",
                    youtube: data.youtube ?? "",
                })
            }
        } catch (error) {
            console.error("Erro ao carregar redes sociais:", error)
        }
       }
       loadSocialLinks();
    }, [])

    return (
        <div className="flex flex-col w-full py-4 items-center justify-center">
            <h1 className="md:text-4xl  text-3xl font-bold text-white mt-20"> IsraellFranca.dev</h1>

            <span className="text-gray-50 mb-5 mt-3"> Veja meus Link</span>

            <main className="flex flex-col w-11/12 max-w-xl text-center "> 
                {links.map((link)=>(
                    <section 
                    style={{ backgroundColor: link.bg}}
                    key={link.id}
                    className="bg-white mb-4 w-full py-2 rounded-lg selection-none transition-transform hover:scale-105 cursor-pointer">
                    <a href={link.url} target='_blank' rel="noopener noreferrer">
                        <p className= " text-base md:text-lg" style={{color:link.color}}>
                            {link.name}
                        </p>
                    </a>
                </section>
                ))}

                {sociallinks && Object.keys(sociallinks).length > 0 && (
                    <footer className="flex justify-center gap-4" >
                    {sociallinks.facebook && (
                    <Social url= {sociallinks.facebook}> 
                    <FaFacebook size={35} color="#fff"/>
                    </Social>
                    )}

                    {sociallinks.youtube && (
                    <Social url={sociallinks.youtube}> 
                    <FaYoutube size={35} color="#fff"/>
                    </Social>
                    )}

                    {sociallinks.instagram && (
                    <Social url={sociallinks.instagram}> 
                    <FaInstagram size={35} color="#fff"/>
                    </Social>
                    )}

                </footer>
                ) }

            </main>
        </div>
    )

}
