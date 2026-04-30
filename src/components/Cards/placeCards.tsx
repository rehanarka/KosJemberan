"use client";
import {motion} from "motion/react"

const placeCard = [
    {
        id : "1",
        wilayah : "Tegal Boto",
        deskripsi : "Wilayah dekat dengan kampus UNEJ dan Polije serta menjadi pusat kuliner dan mahasiswa.",
        foto : "https://picsum.photos/seed/TegalBoto/400/300"
    },
    {
        id : "2",
        wilayah : "Kaliwates",
        deskripsi : "Pusat perbelanjaan seperti Lippo Plaza Jember dan akses yang mudah kemana saja.",
        foto : "https://picsum.photos/seed/Kaliwates/400/300"
    },
    {
        id : "3",
        wilayah : "Semeru",
        deskripsi : "Dekat dengan kampus dan memiliki banyak cafe di sekitarnya.",
        foto : "https://picsum.photos/seed/Semeru/400/300"
    },
];

export default function placeCards(){
    return(
        <motion.div className="my-12 flex gap-6 overflow-x-auto pb-2 md:mx-auto md:justify-center" initial={{y:30, opacity:0}} whileInView={{y:0, opacity:1}} transition={{duration:1}} viewport={{once:true, amount:0.3}} >
            {placeCard.map((place)=> (
                <div  className="relative h-68 min-w-70 overflow-hidden rounded-2xl md:min-w-0 md:w-90" key={place.id}>
                    <img src={place.foto} alt={place.wilayah} className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bottom-0 bg-linear-to-t from-black/70 via-black/25 to-transparent"></div>
                    <div className="absolute bottom-0 p-5">
                        <h1 className="text-lg font-semibold text-white">{place.wilayah}</h1>
                        <p className="mt-2 text-sm leading-6 text-white/90">{place.deskripsi}</p>
                    </div>
                </div>
            ))}
        </motion.div>
    )
}
