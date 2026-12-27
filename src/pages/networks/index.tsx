import { useState, type SubmitEvent , useEffect} from "react";
import { Header } from "../../components/Header";
import { Input } from "../../components/input";

import { db } from '../../services/firebaseConnection'
import { 
    setDoc,
    doc,
    getDoc,
} from 'firebase/firestore'

function normalizeUrl(value: string) {
    const trimmed = value.trim()
    if (!trimmed) return trimmed
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    return `https://${trimmed}`
}

export function Networks(){

    const [facebook, setFacebook] = useState("")
    const [instagram, setInstagram] = useState("")
    const [youtube, setYoutube] = useState("")
    const [saving, setSaving] = useState(false)

    useEffect(()=>{
        async function loadLinks(){
            const docRef = doc(db, "social", "link")
            try {
                const snapshot = await getDoc(docRef)
                if (snapshot.exists()){
                    const data = snapshot.data()
                    setFacebook(data.facebook ?? "")
                    setInstagram(data.instagram ?? "")
                    setYoutube(data.youtube ?? "")
                }
            } catch (error) {
                console.error("Erro ao carregar redes sociais:", error)
            }
        }
        loadLinks();
    }, [])

    async function handleRegister (e:SubmitEvent<HTMLFormElement>){
        e.preventDefault();

        try {
            setSaving(true)
            await setDoc(doc(db, "social", "link"),{
                facebook: normalizeUrl(facebook),
                instagram: normalizeUrl(instagram),
                youtube: normalizeUrl(youtube),
            })
            alert("Links salvos com sucesso")
        } catch (error) {
            console.error("Erro ao salvar", error)
            const message = error instanceof Error ? error.message : String(error)
            if (message.toLowerCase().includes("permission")) {
                alert("Sem permissão para salvar. No Firebase Console → Firestore → Regras, permita escrita para usuários autenticados.")
            } else {
                alert("Erro ao salvar os links")
            }
        } finally {
            setSaving(false)
        }

    }



    return (
        <div className = " flex items-center flex-col min-h-screen pb-7 px-2"> 
            <Header/>

            <h1 className =" text-white text-2xl font-medium mt-8 mb-4">Minhas redes sociais</h1>

            <form className="flex flex-col max-w-xl w-full" onSubmit={handleRegister}>
                <label className=" text-white font-medium mt-2 mb-2">Link do Facebook</label>
                <Input
                type="text"
                placeholder = "Digite a url do facebook..."
                value={facebook}
                onChange = {(e) => setFacebook(e.target.value)}
                />

                <label className=" text-white font-medium mt-2 mb-2">Link do Instagram</label>
                <Input
                type="text"
                placeholder = "Digite a url do Instagram..."
                value={instagram}
                onChange = {(e) => setInstagram(e.target.value)}
                />

                <label className=" text-white font-medium mt-2 mb-2">Link do YouTube</label>
                <Input
                type="text"
                placeholder = "Digite a url do YouTube..."
                value={youtube}
                onChange = {(e) => setYoutube(e.target.value)}
                /> 

                <button
                type="submit"
                disabled={saving}
                className=" text-white bg-blue-600 h-9 rounded-md items-center justify-center flex mb-7 font-medium disabled:opacity-60"
                > {saving ? "Salvando..." : "Salvar Links"}</button>
            </form>
        </div>
    )

}
