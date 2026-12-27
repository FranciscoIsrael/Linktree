import { useState, type SubmitEvent, useEffect} from 'react'
import { Header } from "../../components/Header";
import { Input } from "../../components/input";

import { FiTrash} from 'react-icons/fi'
import { db } from '../../services/firebaseConnection'
import {
    addDoc,
    collection,
    onSnapshot,
    doc,
    deleteDoc,
} from 'firebase/firestore'

interface LinksProps{
    id: string;
    name: string;
    url: string;
    bg: string;
    color: string;
    created: number;
}

function normalizeUrl(value: string) {
    const trimmed = value.trim()
    if (!trimmed) return trimmed
    if (/^https?:\/\//i.test(trimmed)) return trimmed
    return `https://${trimmed}`
}

export function Admin(){

    const [nameInput, setNameInput] = useState ("")
    const [urlInput, setUrlInput] = useState ("")
    const [textColorInput, setTextColorInput] = useState ("#f1f1f1")
    const [backgroundColorInput, setBackgroundColorInput] = useState ("#121212")
    const [saving, setSaving] = useState(false)

    const [links, setLinks] = useState <LinksProps[]>([])

    useEffect( () => {
        const linksRef = collection (db, "links");

        const unsub = onSnapshot(linksRef, (snapshot) => {
            const lista = snapshot.docs.map((item) => {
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
        }, (error) => {
            console.error("Erro ao carregar links:", error)
            alert("Não foi possível carregar os links. Verifique as regras do Firestore.")
        })

        return () => {
            unsub();
        }

    }, [])

    async function handleRegister(e: SubmitEvent<HTMLFormElement>){
        e.preventDefault();
        
        if(nameInput.trim() === "" || urlInput.trim() === ""){
            alert("Preencha todos os campos")
            return;
        }

        try {
            setSaving(true)
            await addDoc(collection(db, "links"), {
                name: nameInput.trim(),
                url: normalizeUrl(urlInput),
                bg: backgroundColorInput,
                color: textColorInput,
                created: new Date()
            })
            setNameInput("")
            setUrlInput("")
        } catch (error) {
            console.error("Erro ao cadastrar no banco", error)
            const message = error instanceof Error ? error.message : String(error)
            if (message.toLowerCase().includes("permission")) {
                alert("Sem permissão para salvar. No Firebase Console → Firestore → Regras, permita escrita para usuários autenticados.")
            } else {
                alert("Erro ao cadastrar no banco")
            }
        } finally {
            setSaving(false)
        }

    }

    async function handleDeleteLink(id: string){
        const docRef = doc(db, "links", id)
        try {
            await deleteDoc(docRef)
        } catch (error) {
            console.error("Erro ao excluir link", error)
            alert("Não foi possível excluir o link. Verifique as regras do Firestore.")
        }

    }

    return (
        <div className="flex items-center flex-col min-h-screen pb-7 px-2">
            <Header/>

            <form className = " flex flex-col mt-8 mb-3 w-full max-w-xl" onSubmit={handleRegister}> 
                <label className = " text-white font-medium mt-2 mb-2"> Nome do Link </label>
                <Input
                placeholder = " Digite o nome do link..."
                value={nameInput}
                onChange={(e) => setNameInput (e.target.value)}
                />

                <label className = " text-white font-medium mt-2 mb-2"> URL do Link </label>
                <Input
                type="text"
                placeholder = " Digite a URL..."
                value={urlInput}
                onChange={(e) => setUrlInput (e.target.value)}
                />

                <section className= "flex my-4 gap-5">
                    <div className = "flex gap-2">
                        <label className = " text-white font-medium mt-2 mb-2"> Cor do Link</label>
                        <input 
                          type="color"
                          value={textColorInput}
                          onChange={ (e) => setTextColorInput (e.target.value)}
                        />
                    </div>

                    <div className = "flex gap-2">
                        <label className = " text-white font-medium mt-2 mb-2"> Fundo do Link</label>
                        <input 
                          type="color"
                          value={backgroundColorInput}
                          onChange={ (e) => setBackgroundColorInput (e.target.value)}
                        />
                    </div>

                </section>

                {nameInput !== '' && (

                <div className = "flex items-center justify-start flex-col mb-7 p-1 border-gray-100/25 border rounded-md">
                    <label className = " text-white font-medium mt-2 mb-3"> Veja como esta ficando:</label>
                    <article 
                    className="w-11/12 max-w-lg flex flex-col items-center justify-between bg-zinc-900 rounded px-1 py-3"
                    style={{ marginBottom: 8, marginTop: 8, backgroundColor: backgroundColorInput}}
                    >
                        <p className="font-medium" style={{color: textColorInput}}>
                            {nameInput}
                        </p>
                    </article>
                </div>

                )}

                <button type="submit" disabled={saving} className="mb-7 bg-blue-600 h-9 rounded-md text-white font-medium gap-4 flex justify-center items-center disabled:opacity-60">
                    {saving ? "Salvando..." : "Cadastrar"}
                </button>
            </form>

            <h1 className = "font-bold text-white mb-4 text-2xl"> Meus Links</h1>

            {links.map((link) => (
                <article 
                key={link.id}
                className=" flex items-center justify-between w-11/12 max-w-xl rounded py-3 px-2 mb-2 select-none" 
                style={{ backgroundColor: link.bg, color: link.color}}>
                    <p>{link.name}</p>
    
                    <div>
                        <button className="border border-dashed p-1 rounded bg-neutral-900"
                        onClick={ () => handleDeleteLink( link.id)}
                        >
                            <FiTrash size = {18} color ="#FFF"/>
                        </button>
                    </div>
                </article>
            ))}

        </div>
    )

}
