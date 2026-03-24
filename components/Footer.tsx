import { Icons } from "@/components/ui/icons";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Footer() {
    return (
        <footer className="bg-qt-darker text-neutral-300 w-full pt-20 pb-10 border-t border-white/10">
            <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
                {/* Top Footer Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-12 mb-20">

                    {/* Brand Column */}
                    <div className="lg:col-span-2 pr-0 lg:pr-12">
                        <div className="mb-8 flex flex-col items-start gap-1">
                            {/* Logo Top Icon */}
                            <Icons.logo className="h-10 lg:h-12 text-qt-gold" />
                            {/* Logo Text */}
                            <div className="text-[28px] font-bold tracking-[-0.05em] text-white flex items-center leading-none mt-2">
                                QU<span className="text-qt-gold">E</span>STRAD<span className="text-qt-gold">E</span>
                            </div>
                        </div>
                        <p className="text-neutral-400 text-base mb-8 leading-relaxed pr-8 font-medium">
                            We care deeply about making<br />Canadians much more financially<br />successful and secure
                        </p>
                        <Button className="font-bold uppercase tracking-wider shadow-sm hover:shadow-md transition-all duration-300">
                            Open an account
                        </Button>
                    </div>

                    {/* Links Columns */}
                    <div className="space-y-6">
                        <h4 className="font-bold text-white mb-6 text-base tracking-wide">Trade & Invest</h4>
                        <ul className="space-y-4 text-[14px] text-neutral-400 font-medium cursor-pointer">
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Self-Directed Investing</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Managed Investing</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">For Active Traders</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Questrade Plus</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Investment Products</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Trading Platforms</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">TradingView</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Pricing</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Learning Centre</Link></li>
                        </ul>
                    </div>

                    <div className="space-y-6">
                        <h4 className="font-bold text-white mb-6 text-base tracking-wide">Account Types</h4>
                        <ul className="space-y-4 text-[14px] text-neutral-400 font-medium cursor-pointer">
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Tax-Free Savings Account (TFSA)</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Registered Retirement Savings Plan (RRSP)</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">First Home Saving Account (FHSA)</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors leading-relaxed block">Registered Education Savings Plan (RESP)</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors mt-6 block text-qt-gold">All Account Types →</Link></li>
                        </ul>
                    </div>

                    <div className="space-y-6">
                        <h4 className="font-bold text-white mb-6 text-base tracking-wide">Company</h4>
                        <ul className="space-y-4 text-[14px] text-neutral-400 font-medium cursor-pointer">
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">About Us</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Affiliate Program</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Programs & Promotions</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Questrade Reserve</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Why Questrade</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Press & Media</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Partners Centre</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Careers</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Accessibility Tool</Link></li>
                            <li><Link href="#" className="hover:text-qt-gold transition-colors">Support</Link></li>
                        </ul>
                    </div>

                    {/* Regulators Column */}
                    <div className="lg:col-span-1 pl-0 lg:pl-10 lg:border-l border-gray-300 flex flex-col gap-8">
                        {/* CIRO */}
                        <div className="flex items-center gap-3">
                            <div className="shrink-0 text-[#104414]">
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8"><path d="M12 2L2 22h20L12 2z" /></svg>
                            </div>
                            <div className="text-[10px] text-gray-700 leading-tight">
                                <span className="font-bold text-gray-900 block text-[11px] mb-0.5">Regulated by CIRO</span>
                                Canadian Investment<br />Regulatory Organization
                            </div>
                        </div>

                        {/* CIPF */}
                        <div className="flex flex-col items-start gap-1">
                            <div className="font-serif font-bold text-4xl tracking-widest text-[#1D2125]">CIPF</div>
                            <div className="text-[8px] tracking-widest text-gray-500 font-medium">Canadian Investor Protection Fund</div>
                        </div>
                    </div>
                </div>

                <hr className="border-gray-200 mb-8" />

                {/* Bottom Horizontal Links */}
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600 mb-8">
                    <Link href="#" className="hover:text-qt-link">Legal notices & disclosures</Link>
                    <span className="text-gray-300">|</span>
                    <Link href="#" className="hover:text-qt-link">Privacy & Security</Link>
                    <span className="text-gray-300">|</span>
                    <Link href="#" className="hover:text-qt-link">Site map</Link>
                    <span className="text-gray-300">|</span>
                    <Link href="#" className="hover:text-qt-link">Accessibility Statement</Link>
                    <span className="text-gray-300">|</span>
                    <Link href="#" className="hover:text-qt-link">CIRO AdvisorReport</Link>
                </div>

                {/* Fine Print */}
                <div className="text-xs text-gray-600 space-y-4 mb-12 max-w-7xl leading-relaxed">
                    <p>
                        Questrade Wealth Management Inc. (QWM) and Questrade, Inc. are wholly owned subsidiaries of Questrade Financial Group Inc. Questrade, Inc. is a registered investment dealer, a member of the Canadian Investment Regulatory Organization (CIRO) and a member of the Canadian Investor Protection Fund (CIPF), the benefits of which are limited to the activities undertaken by Questrade, Inc. QWM is not a member of CIRO or the CIPF. Questrade, Inc. provides administrative, trade execution, custodial and reporting services to you. QWM is a registered Portfolio Manager, Investment Fund Manager, and Exempt Market Dealer and is responsible for managing your account and the investment portfolios within it by providing trade instructions to Questrade, Inc. Questwealth Portfolios® is a service provided by QWM.
                    </p>
                    <p>
                        This webpage is being provided to you for information purposes only, and should not be used or construed as investment, tax or financial advice.
                    </p>
                </div>

                {/* Copyright and Socials */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-sm text-gray-600">
                        © 2026, Questrade, Inc. All Rights Reserved.
                    </div>

                    <div className="flex gap-6 items-center flex-wrap">
                        <Link href="#" className="text-gray-600 hover:text-black transition-colors" aria-label="Instagram">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
                        </Link>
                        <Link href="#" className="font-bold text-lg text-gray-600 hover:text-black transition-colors" aria-label="TikTok">
                            TikTok
                        </Link>
                        <Link href="#" className="text-gray-600 hover:text-black transition-colors" aria-label="LinkedIn">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                        </Link>
                        <Link href="#" className="text-gray-600 hover:text-black transition-colors" aria-label="YouTube">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" /></svg>
                        </Link>
                        <Link href="#" className="text-gray-600 hover:text-black transition-colors" aria-label="X (Twitter)">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" /></svg>
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
