import { ArrowDownToLine, FolderOpen, GithubIcon, LinkedinIcon, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatedCard } from "./animated-card";
import type { Dictionary } from "@/i18n/dictionaries";
import { projectButtonClass } from "./card-project";

type T = Dictionary["hero"];
type Contact = { linkedin: string; github: string };


function CardHeader({ t, contact }: { t: T; contact: Contact }) {

    return (
        <div className="w-full flex items-center justify-between ">
            <div className="flex gap-4 items-center">
                <span className="rounded-full bg-amber-500 w-14 border-amber-700 aspect-square">
                    <Image
                        src="/avatar.png"
                        alt={t.avatarAlt}
                        width={56}
                        height={56}
                        className="w-full h-full object-cover rounded-full"
                    />
                </span>
                <div className="text-sm font-light flex flex-col gap-0">
                    <span className="text-white opacity-60 font-medium text-lg">{t.greeting}</span>
                    <span className="text-sm text-white/65">{t.role}</span>
                </div>

            </div>
            <div className="flex gap-3 items-center">
                <Link href={contact.linkedin}
                    aria-label={t.linkedin}
                    className="cursor-pointer group p-2 rounded-md hover:bg-[#0a66c2] transition-all duration-200 ease-in"
                    target="_blank" rel="noopener noreferrer">
                    <LinkedinIcon className="group-hover:fill-white" />
                </Link>
                <Link href={contact.github} target="_blank" rel="noopener noreferrer"
                    aria-label={t.github}
                    className="cursor-pointer group p-2 rounded-full hover:bg-black duration-200 ease-in"
                >
                    <GithubIcon className="group-hover:fill-white duration-200 ease-in" />
                </Link>
            </div>

        </div>
    )
}

function CardContent({ t, resumePdf }: { t: T; resumePdf: string }) {
    return (
        <div className="flex flex-col gap-8">
            <h1 className="text-3xl md:text-5xl font-light w-full max-w-full md:max-w-[90%] leading-tight md:leading-16">{t.title}</h1>
            <p className="text-base md:text-lg font-extralight leading-8 md:leading-10 max-w-full md:max-w-[60%]">{t.text}</p>

            {/* Ações principais */}
            <div className="flex flex-wrap gap-3">
                <a href="#projetos" className={projectButtonClass.primary}>
                    <FolderOpen aria-hidden className="size-4" />
                    {t.ctaProjects}
                </a>
                <a href={resumePdf} download className={projectButtonClass.secondary}>
                    <ArrowDownToLine aria-hidden className="size-4" />
                    {t.ctaResume}
                </a>
                <a href="#contato" className={projectButtonClass.secondary}>
                    <MessageCircle aria-hidden className="size-4" />
                    {t.ctaContact}
                </a>
            </div>
        </div>
    )
}

export function CardAnimated({ t, resumePdf, contact }: { t: T; resumePdf: string; contact: Contact }) {
    return (
        <AnimatedCard
            glowColor="245, 179, 76"
            aboveTheFold
            className="relative w-full max-w-5xl overflow-hidden h-auto flex flex-col gap-12 isolate rounded-[2rem] bg-[#131311] p-6 md:p-12 border border-white/5 rounded-br-lg rounded-tr-[50px]"
        >
            {/* Background animado */}
            <div className="absolute left-1/2 top-1/2 z-0 size-[1600px] -translate-x-1/2 -translate-y-1/2 pointer-events-none will-change-transform">
                <div className="w-full h-full animate-rotate-bg">
                    <Image
                        src="/card-background.png"
                        alt=""
                        width={1010}
                        height={1010}
                        sizes="1010px"
                        className="w-full h-full object-cover opacity-60"
                    />
                </div>
            </div>
            <CardHeader t={t} contact={contact} />
            <CardContent t={t} resumePdf={resumePdf} />
        </AnimatedCard>

    )
}
