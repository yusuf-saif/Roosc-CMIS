import { ShieldCheck } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sky-600 text-white shadow-sm">
                <ShieldCheck className="size-5" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-bold text-slate-900 dark:text-white">
                    ROOSC-CMIS
                </span>
                <span className="truncate text-[10px] font-medium text-sky-700 dark:text-sky-400">
                    Kaduna NGA-1039
                </span>
            </div>
        </>
    );
}
