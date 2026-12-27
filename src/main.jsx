import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { ArrowRight, ArrowUpRight, ArrowDownToLine, BadgeCheck, Check, ChevronDown, Droplet, HeartHandshake, HeartPulse, MapPin, Menu, Search, ShieldCheck, X, LockKeyhole, Trash2, LogIn, LogOut, FileText, Eye, UserCheck, Phone, Quote } from 'lucide-react';
import './style.css';
import './mobile-polish.css';
const CinematicWorld = lazy(() => import('./CinematicWorld.jsx'));
import './cinematic-v2.css';
import './cinematic-v2-polish.css';