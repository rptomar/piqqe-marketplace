'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  StudioOnboardingState,
  INITIAL_STUDIO_STATE,
  STUDIO_ROLES,
  DesignRoom,
} from '../types';
import { SAMPLE_FLOOR_PLAN_SVG } from '../blueprint-assets';
import BriefingCallPanel from '../components/BriefingCallPanel';
import {
  BriefingCallData,
  GeneratedMomEntry,
  INITIAL_BRIEFING_CALL_DATA,
} from '../briefing-types';
import {
  GalleryItem,
  MoodboardItem,
  RoomScope,
  ChatMessage,
  ClientShareConfig,
  MoodboardCanvasElement,
  MoodboardPageConfig,
  CanvasElementSize,
  MoodboardVersion,
  BOQVersion,
  ClientFeedbackEntry,
} from '../boq-types';
import {
  GALLERY_ITEMS,
  INITIAL_ROOM_SCOPES,
  INITIAL_MOODBOARD_ITEMS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_MOODBOARD_PAGES,
  INITIAL_CANVAS_ELEMENTS,
  INITIAL_MOODBOARD_VERSIONS,
  INITIAL_BOQ_VERSIONS,
} from '../gallery-data';
import {
  Sparkles,
  Layers,
  Grid,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  RotateCw,
  MousePointer,
  Square,
  Move,
  Download,
  Share2,
  ArrowLeft,
  History,
  Menu,
  Home,
  Wallet,
  TrendingUp,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
  Mic,
  CheckCheck,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  CornerDownRight,
  Building2,
  CheckCircle2,
  Info,
  Sliders,
  Eye,
  Palette,
  Hammer,
  Compass,
  FileText,
  MapPin,
  Clock,
  Briefcase,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ShieldCheck,
  Check,
  Pencil,
  Plus,
  Trash2,
  MessageSquare,
  Camera,
  Image as ImageIcon,
  Zap,
  ShoppingBag,
  Tag,
  Search,
  Filter,
  X,
  Send,
  Users,
  UserCheck,
  FileSpreadsheet,
  Printer,
  Copy,
  CopyPlus,
  Lock,
  Type,
  FileDown,
  Layout,
  Upload,
  Link as LinkIcon,
  Bold,
  Italic,
  Circle,
} from 'lucide-react';

export default function StudioDashboardPage() {
  const router = useRouter();

  // Loaded Onboarding State
  const [studioState, setStudioState] = useState<StudioOnboardingState>(INITIAL_STUDIO_STATE);

  // Active View Modes: 2D Canvas vs Interactive Moodboard vs Automated BOQ
  const [viewMode, setViewMode] = useState<'CANVAS' | 'MOODBOARD' | 'BOQ'>('CANVAS');

  // Room Management
  const [activeRoomId, setActiveRoomId] = useState<string>('room_living');
  const [selectedCanvasItem, setSelectedCanvasItem] = useState<string>('Grand Living & Foyer');

  // Scope of Work State per room
  const [roomScopes, setRoomScopes] = useState<Record<string, RoomScope>>(INITIAL_ROOM_SCOPES);

  // Moodboard Items State (connected to BOQ)
  const [moodboardItems, setMoodboardItems] = useState<MoodboardItem[]>(INITIAL_MOODBOARD_ITEMS);

  // Canva-Style Moodboard Pages & Freeform Elements
  const [moodboardPages, setMoodboardPages] = useState<Record<string, MoodboardPageConfig[]>>(INITIAL_MOODBOARD_PAGES);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [canvasElements, setCanvasElements] = useState<MoodboardCanvasElement[]>(INITIAL_CANVAS_ELEMENTS);
  const [artboardTheme, setArtboardTheme] = useState<'DARK' | 'CREAM' | 'WHITE' | 'SLATE'>('DARK');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const canvasArtboardRef = useRef<HTMLDivElement | null>(null);

  // Left Panel Minimize & Drag Resize (ChatGPT style)
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState<boolean>(false);
  const [leftPanelWidth, setLeftPanelWidth] = useState<number>(300);
  const [isResizingLeftPanel, setIsResizingLeftPanel] = useState<boolean>(false);

  // Right Briefing Call Panel Minimize & Drag Resize (2D Floor Plan Tab)
  const [briefingData, setBriefingData] = useState<BriefingCallData>(INITIAL_BRIEFING_CALL_DATA);
  const [hasLoadedBriefing, setHasLoadedBriefing] = useState<boolean>(false);
  const [isRightBriefingCollapsed, setIsRightBriefingCollapsed] = useState<boolean>(false);
  const [rightBriefingWidth, setRightBriefingWidth] = useState<number>(380);

  const handleRightBriefingResizeMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = rightBriefingWidth;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = startX - moveEvent.clientX;
      const newWidth = Math.max(300, Math.min(540, startWidth + deltaX));
      setRightBriefingWidth(newWidth);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleLeftPanelResizeMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingLeftPanel(true);
    const startX = e.clientX;
    const startWidth = leftPanelWidth;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const newWidth = Math.max(180, Math.min(460, startWidth + deltaX));
      setLeftPanelWidth(newWidth);
    };

    const onMouseUp = () => {
      setIsResizingLeftPanel(false);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Captured Room Snapshots (Room ID -> SVG/Image data)
  const [roomSnapshots, setRoomSnapshots] = useState<Record<string, string>>({
    room_living: SAMPLE_FLOOR_PLAN_SVG,
    room_dining: SAMPLE_FLOOR_PLAN_SVG,
    room_kitchen: SAMPLE_FLOOR_PLAN_SVG,
    room_master_bed: SAMPLE_FLOOR_PLAN_SVG,
  });

  // Canvas Settings (for 2D Floor Plan)
  const [activeLayer, setActiveLayer] = useState<'ALL' | 'WALL' | 'FLOOR' | 'CEILING' | 'SPACE'>('ALL');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [activeTool, setActiveTool] = useState<'SELECT' | 'PAN' | 'SNAPSHOT' | 'MEASURE'>('SELECT');
  const [mouseCoords, setMouseCoords] = useState<{ x: number; y: number }>({ x: 18.4, y: 12.2 });

  // Drawers & Modals
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);
  const [galleryTier, setGalleryTier] = useState<'ALL' | 'OPEN' | 'PREMIUM'>('ALL');
  const [galleryCategory, setGalleryCategory] = useState<string>('ALL');
  const [gallerySearch, setGallerySearch] = useState<string>('');

  // Canva-Style "Add Image" Modal
  const [isAddImageModalOpen, setIsAddImageModalOpen] = useState<boolean>(false);
  const [customImageUrl, setCustomImageUrl] = useState<string>('');
  const [customImageTitle, setCustomImageTitle] = useState<string>('');
  const [customImageCategory, setCustomImageCategory] = useState<string>('Furniture & Accents');
  const fileUploadInputRef = useRef<HTMLInputElement | null>(null);

  // Canva-Style "Add Text" (Pure Borderless Typography)
  const [isAddTextModalOpen, setIsAddTextModalOpen] = useState<boolean>(false);
  const [customTextHeading, setCustomTextHeading] = useState<string>('');
  const [customTextFontFamily, setCustomTextFontFamily] = useState<string>("'Playfair Display', serif");
  const [customTextFontSize, setCustomTextFontSize] = useState<number>(28);
  const [customTextColor, setCustomTextColor] = useState<string>('#FAF7F2');
  const [customTextIsBold, setCustomTextIsBold] = useState<boolean>(true);
  const [customTextIsItalic, setCustomTextIsItalic] = useState<boolean>(false);

  // Canva-Style "Add Arrow" Modal
  const [isAddArrowModalOpen, setIsAddArrowModalOpen] = useState<boolean>(false);
  const [selectedArrowDirection, setSelectedArrowDirection] = useState<'RIGHT' | 'LEFT' | 'UP' | 'DOWN' | 'CURVED_RIGHT'>('RIGHT');
  const [selectedArrowColor, setSelectedArrowColor] = useState<string>('#B8924A');

  // Canva-Style "Add Swatch / Shape" Modal
  const [isAddSwatchModalOpen, setIsAddSwatchModalOpen] = useState<boolean>(false);
  const [selectedSwatchHex, setSelectedSwatchHex] = useState<string>('#B8924A');
  const [selectedSwatchName, setSelectedSwatchName] = useState<string>('Imperial Brass Accent');
  const [selectedSwatchShape, setSelectedSwatchShape] = useState<'CIRCLE' | 'RECT' | 'LINE'>('CIRCLE');

  // Room PDF Export Modal & Luxury Dossier Settings
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState<boolean>(false);
  const [pdfRoomSelection, setPdfRoomSelection] = useState<'ACTIVE_ROOM' | 'ALL_ROOMS'>('ACTIVE_ROOM');
  const [pdfTheme, setPdfTheme] = useState<'DARK_GOLD' | 'CREAM_BRONZE'>('DARK_GOLD');
  const [pdfIncludeBlueprint, setPdfIncludeBlueprint] = useState<boolean>(true);
  const [pdfIncludeMoodboard, setPdfIncludeMoodboard] = useState<boolean>(true);
  const [pdfIncludeBOQ, setPdfIncludeBOQ] = useState<boolean>(true);
  const [pdfIncludeSignoff, setPdfIncludeSignoff] = useState<boolean>(true);

  // Dual Chat Drawer
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatChannel, setChatChannel] = useState<'INTERNAL' | 'CLIENT'>('INTERNAL');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [chatInputText, setChatInputText] = useState<string>('');
  const [isChatAttachOpen, setIsChatAttachOpen] = useState<boolean>(false);

  // Share Modal
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [shareConfig, setShareConfig] = useState<ClientShareConfig>({
    shareUrl: 'http://localhost:3000/studio/review',
    showPricing: true,
    showDetailedBOQ: true,
    showMaterialSpecs: true,
    allowClientComments: true,
    clientApproved: true,
    approvedAt: '2026-11-24T11:00:00Z',
    passcodeProtected: false,
  });

  // Platform Navigation Menu Bar State
  const [isPlatformNavOpen, setIsPlatformNavOpen] = useState<boolean>(false);

  // Proposal Version Management State
  const [isVersionModalOpen, setIsVersionModalOpen] = useState<boolean>(false);
  const [currentVersion, setCurrentVersion] = useState<string>('v1.2');
  const [moodboardVersionsList, setMoodboardVersionsList] = useState<MoodboardVersion[]>(INITIAL_MOODBOARD_VERSIONS);
  const [boqVersionsList, setBoqVersionsList] = useState<BOQVersion[]>(INITIAL_BOQ_VERSIONS);
  const [newVersionNameInput, setNewVersionNameInput] = useState<string>('');
  const [newVersionSummaryInput, setNewVersionSummaryInput] = useState<string>('');

  // BOQ Filter
  const [boqRoomFilter, setBoqRoomFilter] = useState<string>('ALL');

  // Toast Notification
  const [notification, setNotification] = useState<string | null>(null);
  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Load saved state from Local Storage
  useEffect(() => {
    try {
      let loadedProject: StudioOnboardingState['project'] | null = null;
      const saved = localStorage.getItem('piqqe_design_studio_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        setStudioState(parsed);
        loadedProject = parsed.project || null;
        if (parsed.rooms && parsed.rooms.length > 0) {
          setActiveRoomId(parsed.rooms[0].id);
          setSelectedCanvasItem(parsed.rooms[0].name);
        }
      }

      const savedBriefing = localStorage.getItem('piqqe_briefing_call_data');
      if (savedBriefing) {
        setBriefingData(JSON.parse(savedBriefing));
      } else if (loadedProject) {
        setBriefingData((prev) => ({
          ...prev,
          clientName: loadedProject?.clientName || prev.clientName,
          clientPhone: loadedProject?.clientPhone || prev.clientPhone,
          clientEmail: loadedProject?.clientEmail || prev.clientEmail,
          configuration: loadedProject?.subTypeConfig || prev.configuration,
          estimatedBudgetLakhs: loadedProject?.budgetEstLakhs || prev.estimatedBudgetLakhs,
          carpetAreaSqFt: loadedProject?.carpetAreaSqFt || prev.carpetAreaSqFt,
          targetDays: loadedProject?.targetDays || prev.targetDays,
          cityLocality: loadedProject?.locationArea || loadedProject?.city || prev.cityLocality,
        }));
      }
      setHasLoadedBriefing(true);

      // Always force code-generated CAD blueprint vector SVG (guarantees architectural quality)
      setRoomSnapshots({
        room_living: SAMPLE_FLOOR_PLAN_SVG,
        room_dining: SAMPLE_FLOOR_PLAN_SVG,
        room_kitchen: SAMPLE_FLOOR_PLAN_SVG,
        room_master_bed: SAMPLE_FLOOR_PLAN_SVG,
      });
    } catch {
      setHasLoadedBriefing(true);
    }
  }, []);

  // Persist Briefing Call Form automatically
  useEffect(() => {
    if (!hasLoadedBriefing) return;
    try {
      localStorage.setItem('piqqe_briefing_call_data', JSON.stringify(briefingData));
    } catch {
      // ignore storage quota errors
    }
  }, [briefingData, hasLoadedBriefing]);

  // Sync Briefing Call Project Details into Studio Header & Storage
  const handleSyncBriefingToStudio = (data: BriefingCallData) => {
    setStudioState((prev) => {
      const updated: StudioOnboardingState = {
        ...prev,
        project: {
          ...prev.project,
          clientName: data.clientName,
          clientPhone: data.clientPhone,
          clientEmail: data.clientEmail,
          subTypeConfig: data.configuration,
          budgetEstLakhs: data.estimatedBudgetLakhs,
          carpetAreaSqFt: data.carpetAreaSqFt,
          targetDays: data.targetDays,
          locationArea: data.cityLocality,
        },
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem('piqqe_design_studio_state', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    showNotification('✓ Briefing Call details synced to Studio Header & Project Profile!');
  };

  // Auto-apply Lifestyle & Smart Tech choices to Room Scope Matrix
  const handleSmartSyncScopes = (data: BriefingCallData) => {
    const enableAutomation = data.lightingAutomationTier !== 'Standard Architectural Lighting';
    const enableHeavyMillwork = data.workFromHome || data.storageNeeds.trim().length > 0;

    setRoomScopes((prev) => {
      const next = { ...prev };
      studioState.rooms.forEach((rm) => {
        const isPriority = data.priorityRoomIds.includes(rm.id);
        const existing = next[rm.id] || {
          roomId: rm.id,
          civilAndDemolition: false,
          flooringAndTiling: true,
          falseCeilingAndElectrical: true,
          customMillwork: true,
          looseFurniture: true,
          wallPanellingAndFinishes: true,
          softFurnishings: true,
          hvacAndAutomation: false,
        };
        next[rm.id] = {
          ...existing,
          hvacAndAutomation: enableAutomation ? true : existing.hvacAndAutomation,
          customMillwork: enableHeavyMillwork || isPriority ? true : existing.customMillwork,
          wallPanellingAndFinishes: isPriority ? true : existing.wallPanellingAndFinishes,
          softFurnishings: isPriority ? true : existing.softFurnishings,
        };
      });
      return next;
    });
    showNotification('✓ Smart lifestyle & automation scopes applied across rooms!');
  };

  // Push Generated MOM directly into Internal or Client WhatsApp Chat
  const handleSendMomToChat = (mom: GeneratedMomEntry, channel: 'CLIENT' | 'INTERNAL') => {
    const momChatMsg: ChatMessage = {
      id: 'msg_' + Math.random().toString(36).substring(2, 9),
      channel,
      senderName: studioState.profile.fullName || 'Lead Designer',
      senderRole: channel === 'INTERNAL' ? 'Lead Architect' : 'PIQQE Verified Studio',
      isCurrentUser: true,
      text: mom.summaryText,
      timestamp: 'Just now',
      attachment: {
        type: 'BOQ_LINK',
        title: `${mom.version} • Client Briefing Summary`,
      },
    };
    setChatMessages((prev) => [...prev, momChatMsg]);
    setChatChannel(channel);
    setIsChatOpen(true);
    showNotification(`✓ ${mom.version} dispatched to ${channel === 'CLIENT' ? 'Client' : 'Internal Team'} Chat!`);
  };

  // Complete Handover -> Sync State & Open Interactive Moodboard
  const handleCompleteHandoverToMoodboard = () => {
    handleSyncBriefingToStudio(briefingData);
    handleSmartSyncScopes(briefingData);
    setViewMode('MOODBOARD');
    showNotification('✓ Presales Handover Complete! Moodboard & BOQ initialized.');
  };

  const currentRoleObj = STUDIO_ROLES.find((r) => r.id === studioState.role) || STUDIO_ROLES[0];
  const activeRoom = studioState.rooms.find((r) => r.id === activeRoomId) || studioState.rooms[0];
  const activeRoomScope = roomScopes[activeRoomId] || {
    roomId: activeRoomId,
    civilAndDemolition: false,
    flooringAndTiling: true,
    falseCeilingAndElectrical: true,
    customMillwork: true,
    looseFurniture: true,
    wallPanellingAndFinishes: true,
    softFurnishings: true,
    hvacAndAutomation: false,
  };

  // Active Room Canva Pages
  const currentRoomPages = moodboardPages[activeRoomId] || [
    {
      pageIndex: 0,
      title: 'Page 1: Concept & Spatial Palette',
      subtitle: `${activeRoom.name} Finishes`,
      layoutTemplate: 'EDITORIAL_COLLAGE',
      backgroundColor: 'DARK',
    },
  ];

  // Active Room Canvas Elements for active page
  const activePageCanvasElements = canvasElements.filter(
    (el) => el.roomId === activeRoomId && el.pageIndex === activePageIndex
  );

  // Canvas Mouse Move
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 36;
    const y = ((e.clientY - rect.top) / rect.height) * 24;
    setMouseCoords({ x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) });
  };

  // Handle Room Selection
  const handleSelectRoom = (room: DesignRoom) => {
    setActiveRoomId(room.id);
    setSelectedCanvasItem(room.name);
    setActivePageIndex(0);
    showNotification(`Active Room: ${room.name}`);
  };

  // Room Snapshot Tool: Captures Room Plan from the floor plan (always code-generated architectural SVG)
  const handleCaptureRoomSnapshot = (roomId: string) => {
    const activeDataUrl = SAMPLE_FLOOR_PLAN_SVG;
    setRoomSnapshots((prev) => ({
      ...prev,
      [roomId]: activeDataUrl,
    }));
    showNotification(`📸 Captured ${activeRoom.name} Blueprint Snapshot for Moodboard!`);
  };

  // Toggle Room Scope
  const toggleRoomScopeItem = (scopeKey: keyof RoomScope) => {
    setRoomScopes((prev) => {
      const current = prev[activeRoomId] || activeRoomScope;
      return {
        ...prev,
        [activeRoomId]: {
          ...current,
          [scopeKey]: !current[scopeKey],
        },
      };
    });
    showNotification(`Updated scope for ${activeRoom.name}`);
  };

  // Selected Canvas Element for Quick Tool Inspector
  const selectedCanvasElement = canvasElements.find((el) => el.id === selectedElementId) || null;

  // Add Item from Factory Gallery into Moodboard & BOQ
  const handleAddGalleryItemToMoodboard = (item: GalleryItem) => {
    let initialQty = 1;
    if (item.unit === 'sq.ft') {
      if (item.mainCategory === 'Flooring & Surfaces' || item.mainCategory === 'False Ceiling & Lighting') {
        initialQty = activeRoom.areaSqFt;
      } else if (item.mainCategory === 'Woodwork & Millwork') {
        initialQty = Math.round(activeRoom.areaSqFt * 0.35);
      } else {
        initialQty = Math.round(activeRoom.areaSqFt * 0.5);
      }
    } else if (item.unit === 'Rft') {
      initialQty = 32;
    }

    const newMoodboardItem: MoodboardItem = {
      id: 'mb_' + Math.random().toString(36).substring(2, 9),
      galleryItemId: item.id,
      roomId: activeRoomId,
      name: item.name,
      image: item.image,
      mainCategory: item.mainCategory,
      productCategory: item.productCategory,
      serviceComponent: item.serviceComponent,
      productComponent: item.productComponent,
      unit: item.unit,
      materialRate: item.materialRate,
      labourRate: item.labourRate,
      quantity: initialQty,
      designerNote: `Specified for ${activeRoom.name} according to turnkey spatial plan.`,
      addedAt: new Date().toISOString(),
    };

    // Stagger pure image coordinates so it lands gracefully on the canvas
    const currentElemCount = activePageCanvasElements.length;
    const staggeredX = 70 + ((currentElemCount * 45) % 360);
    const staggeredY = 90 + ((currentElemCount * 35) % 260);

    const newCanvasElem: MoodboardCanvasElement = {
      id: 'c_elem_' + Math.random().toString(36).substring(2, 9),
      roomId: activeRoomId,
      pageIndex: activePageIndex,
      type: 'IMAGE',
      title: item.name,
      image: item.image,
      x: staggeredX,
      y: staggeredY,
      width: 320,
      rotation: 0,
      zIndex: currentElemCount + 10,
      linkedGalleryItemId: item.id,
      materialRate: item.materialRate,
      labourRate: item.labourRate,
      unit: item.unit,
      quantity: initialQty,
      designerNote: `Specified for ${activeRoom.name}`,
    };

    setMoodboardItems((prev) => [...prev, newMoodboardItem]);
    setCanvasElements((prev) => [...prev, newCanvasElem]);
    setSelectedElementId(newCanvasElem.id);
    showNotification(`✓ Landed pure image on ${activeRoom.name} artboard & linked to BOQ!`);
  };

  // Add Custom Uploaded Image to Canvas
  const handleAddCustomImageElement = (imgUrl: string, title: string) => {
    if (!imgUrl) return;
    const currentElemCount = activePageCanvasElements.length;
    const staggeredX = 90 + ((currentElemCount * 40) % 340);
    const staggeredY = 100 + ((currentElemCount * 30) % 240);

    const newElem: MoodboardCanvasElement = {
      id: 'c_elem_' + Math.random().toString(36).substring(2, 9),
      roomId: activeRoomId,
      pageIndex: activePageIndex,
      type: 'IMAGE',
      title: title || 'Custom Visual',
      image: imgUrl,
      x: staggeredX,
      y: staggeredY,
      width: 330,
      rotation: 0,
      zIndex: currentElemCount + 10,
      designerNote: 'Custom designer reference visual.',
    };
    setCanvasElements((prev) => [...prev, newElem]);
    setSelectedElementId(newElem.id);
    setIsAddImageModalOpen(false);
    setCustomImageUrl('');
    setCustomImageTitle('');
    showNotification(`✓ Landed image on ${activeRoom.name} Page ${activePageIndex + 1}!`);
  };

  // Handle Local Device Image File Upload
  const handleDeviceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      handleAddCustomImageElement(dataUrl, file.name.replace(/\.[^/.]+$/, ''));
    };
    reader.readAsDataURL(file);
  };

  // Add Custom Borderless Typography Text Element
  const handleAddCustomTextElement = () => {
    if (!customTextHeading.trim()) return;
    const currentElemCount = activePageCanvasElements.length;
    const staggeredX = 80 + ((currentElemCount * 25) % 260);
    const staggeredY = 50 + ((currentElemCount * 25) % 200);

    const newElem: MoodboardCanvasElement = {
      id: 'c_elem_' + Math.random().toString(36).substring(2, 9),
      roomId: activeRoomId,
      pageIndex: activePageIndex,
      type: 'TEXT',
      text: customTextHeading.trim(),
      fontFamily: customTextFontFamily,
      fontSize: customTextFontSize,
      color: customTextColor,
      fontWeight: customTextIsBold ? '700' : '400',
      isItalic: customTextIsItalic,
      x: staggeredX,
      y: staggeredY,
      width: 420,
      rotation: 0,
      zIndex: currentElemCount + 20,
    };
    setCanvasElements((prev) => [...prev, newElem]);
    setSelectedElementId(newElem.id);
    setIsAddTextModalOpen(false);
    setCustomTextHeading('');
    showNotification('✓ Added pure borderless typography to artboard!');
  };

  // Add Arrow Pointer Element
  const handleAddArrowElement = (direction: 'RIGHT' | 'LEFT' | 'UP' | 'DOWN' | 'CURVED_RIGHT' = 'RIGHT', color = '#B8924A') => {
    const currentElemCount = activePageCanvasElements.length;
    const newArrowElem: MoodboardCanvasElement = {
      id: 'c_elem_' + Math.random().toString(36).substring(2, 9),
      roomId: activeRoomId,
      pageIndex: activePageIndex,
      type: 'ARROW',
      arrowDirection: direction,
      color: color,
      x: 360,
      y: 280 + ((currentElemCount * 30) % 150),
      width: 100,
      rotation: 0,
      zIndex: currentElemCount + 15,
    };
    setCanvasElements((prev) => [...prev, newArrowElem]);
    setSelectedElementId(newArrowElem.id);
    setIsAddArrowModalOpen(false);
    showNotification('✓ Added architectural pointer arrow to artboard!');
  };

  // Add Custom Color Swatch / Shape
  const handleAddColorSwatch = (hex: string, name: string, shapeType: 'CIRCLE' | 'RECT' | 'LINE' = 'CIRCLE') => {
    const currentElemCount = activePageCanvasElements.length;
    const newElem: MoodboardCanvasElement = {
      id: 'c_elem_' + Math.random().toString(36).substring(2, 9),
      roomId: activeRoomId,
      pageIndex: activePageIndex,
      type: 'SWATCH',
      title: name,
      colorHex: hex,
      colorName: name,
      shapeType: shapeType,
      x: 780,
      y: 110 + ((currentElemCount * 55) % 270),
      width: shapeType === 'LINE' ? 140 : 76,
      rotation: 0,
      zIndex: currentElemCount + 12,
    };
    setCanvasElements((prev) => [...prev, newElem]);
    setSelectedElementId(newElem.id);
    setIsAddSwatchModalOpen(false);
    showNotification(`✓ Placed ${name} color chip on artboard!`);
  };

  // Freeform Mouse Drag Handler for Moving Elements
  const handleElementMouseDown = (e: React.MouseEvent, elemId: string) => {
    e.stopPropagation();
    setSelectedElementId(elemId);

    const elem = canvasElements.find((el) => el.id === elemId);
    if (!elem) return;

    const startMouseX = e.clientX;
    const startMouseY = e.clientY;
    const startElemX = elem.x;
    const startElemY = elem.y;

    setIsDragging(true);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startMouseX;
      const dy = moveEvent.clientY - startMouseY;

      setCanvasElements((prev) =>
        prev.map((el) => {
          if (el.id !== elemId) return el;
          return {
            ...el,
            x: Math.max(10, Math.round(startElemX + dx)),
            y: Math.max(10, Math.round(startElemY + dy)),
          };
        })
      );
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Handle Corner Resize Handle Mouse Down
  const handleResizeHandleMouseDown = (e: React.MouseEvent, elemId: string) => {
    e.stopPropagation();
    const elem = canvasElements.find((el) => el.id === elemId);
    if (!elem) return;

    const startMouseX = e.clientX;
    const startWidth = elem.width;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startMouseX;
      const newWidth = Math.max(40, Math.min(1000, Math.round(startWidth + dx)));

      setCanvasElements((prev) =>
        prev.map((el) => (el.id === elemId ? { ...el, width: newWidth } : el))
      );
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Handle Rotation Handle Mouse Down
  const handleRotateHandleMouseDown = (e: React.MouseEvent, elemId: string) => {
    e.stopPropagation();
    const elem = canvasElements.find((el) => el.id === elemId);
    if (!elem) return;

    const targetEl = e.currentTarget.parentElement as HTMLElement;
    const rect = targetEl ? targetEl.getBoundingClientRect() : null;
    const centerX = rect ? rect.left + rect.width / 2 : e.clientX;
    const centerY = rect ? rect.top + rect.height / 2 : e.clientY;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const radians = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
      let degrees = Math.round(radians * (180 / Math.PI)) + 90;
      if (degrees < 0) degrees += 360;
      degrees = degrees % 360;

      setCanvasElements((prev) =>
        prev.map((el) => (el.id === elemId ? { ...el, rotation: degrees } : el))
      );
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Quick Rotate Element by Degrees Step
  const handleRotateStep = (elemId: string, delta: number) => {
    setCanvasElements((prev) =>
      prev.map((el) => {
        if (el.id !== elemId) return el;
        let nextRot = (el.rotation + delta) % 360;
        if (nextRot < 0) nextRot += 360;
        return { ...el, rotation: nextRot };
      })
    );
  };

  // Quick Scale / Zoom Element Step
  const handleScaleStep = (elemId: string, delta: number) => {
    setCanvasElements((prev) =>
      prev.map((el) => {
        if (el.id !== elemId) return el;
        if (el.type === 'TEXT') {
          const nextFontSize = Math.max(10, Math.min(96, (el.fontSize || 28) + (delta > 0 ? 3 : -3)));
          return { ...el, fontSize: nextFontSize };
        }
        const nextWidth = Math.max(40, Math.min(1000, el.width + delta));
        return { ...el, width: nextWidth };
      })
    );
  };

  // Layering: Bring Forward / Send Backward
  const handleLayerStep = (elemId: string, direction: 'UP' | 'DOWN') => {
    setCanvasElements((prev) =>
      prev.map((el) => {
        if (el.id !== elemId) return el;
        const currentZ = el.zIndex || 10;
        return { ...el, zIndex: direction === 'UP' ? currentZ + 2 : Math.max(1, currentZ - 2) };
      })
    );
  };

  // Duplicate / Clone Canvas Element
  const handleDuplicateElement = (elemId: string) => {
    const elem = canvasElements.find((el) => el.id === elemId);
    if (!elem) return;
    const duplicated: MoodboardCanvasElement = {
      ...elem,
      id: 'c_elem_' + Math.random().toString(36).substring(2, 9),
      x: elem.x + 30,
      y: elem.y + 30,
      zIndex: (elem.zIndex || 10) + 1,
    };
    setCanvasElements((prev) => [...prev, duplicated]);
    setSelectedElementId(duplicated.id);
    showNotification('Cloned element on artboard');
  };

  // Generic Canvas Element Property Updater
  const handleUpdateElementProp = <K extends keyof MoodboardCanvasElement>(
    elemId: string,
    key: K,
    val: MoodboardCanvasElement[K]
  ) => {
    setCanvasElements((prev) =>
      prev.map((el) => (el.id === elemId ? { ...el, [key]: val } : el))
    );
  };

  // Add New Page in Active Room
  const handleAddNewPage = () => {
    const newPageIdx = currentRoomPages.length;
    const newPage: MoodboardPageConfig = {
      pageIndex: newPageIdx,
      title: `Page ${newPageIdx + 1}: Detail Specifications`,
      subtitle: `${activeRoom.name} Partitions & Fixtures`,
      layoutTemplate: 'EDITORIAL_COLLAGE',
      backgroundColor: 'DARK',
    };

    setMoodboardPages((prev) => ({
      ...prev,
      [activeRoomId]: [...(prev[activeRoomId] || currentRoomPages), newPage],
    }));
    setActivePageIndex(newPageIdx);
    showNotification(`Created Page ${newPageIdx + 1} for ${activeRoom.name}!`);
  };

  // Remove Canvas Element
  const handleRemoveCanvasElement = (elemId: string) => {
    setCanvasElements((prev) => prev.filter((el) => el.id !== elemId));
    if (selectedElementId === elemId) setSelectedElementId(null);
    showNotification('Removed element from artboard.');
  };

  // Room PDF Export Modal Trigger
  const handleDownloadRoomPdf = () => {
    setIsPdfPreviewOpen(true);
  };

  // Remove Item from Moodboard & BOQ
  const handleRemoveMoodboardItem = (itemId: string) => {
    setMoodboardItems((prev) => prev.filter((item) => item.id !== itemId));
    showNotification('Item removed from Moodboard and BOQ.');
  };

  // Send Chat Message
  const handleSendChatMessage = () => {
    if (!chatInputText.trim()) return;

    const newMessage: ChatMessage = {
      id: 'msg_' + Math.random().toString(36).substring(2, 9),
      channel: chatChannel,
      senderName: studioState.profile.fullName || 'Lead Designer',
      senderRole: chatChannel === 'INTERNAL' ? 'Lead Architect' : 'PIQQE Verified Studio',
      isCurrentUser: true,
      text: chatInputText.trim(),
      timestamp: 'Just now',
    };

    setChatMessages((prev) => [...prev, newMessage]);
    setChatInputText('');
  };

  // Filtered Gallery Items
  const filteredGalleryItems = GALLERY_ITEMS.filter((item) => {
    if (galleryTier !== 'ALL' && item.tier !== galleryTier) return false;
    if (galleryCategory !== 'ALL' && item.mainCategory !== galleryCategory) return false;
    if (gallerySearch.trim()) {
      const q = gallerySearch.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.productCategory.toLowerCase().includes(q) ||
        item.productComponent.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Moodboard items for active room
  const activeRoomMoodboardItems = moodboardItems.filter((i) => i.roomId === activeRoomId);

  // BOQ Calculations
  const boqFilteredItems =
    boqRoomFilter === 'ALL'
      ? moodboardItems
      : moodboardItems.filter((i) => i.roomId === boqRoomFilter);

  const totalMaterialCost = boqFilteredItems.reduce(
    (sum, item) => sum + item.materialRate * item.quantity,
    0
  );
  const totalLabourCost = boqFilteredItems.reduce(
    (sum, item) => sum + item.labourRate * item.quantity,
    0
  );
  const subtotalExecutionCost = totalMaterialCost + totalLabourCost;
  const managementFee = Math.round(subtotalExecutionCost * 0.1);
  const gstTax = Math.round((subtotalExecutionCost + managementFee) * 0.18);
  const grandTurnkeyTotal = subtotalExecutionCost + managementFee + gstTax;

  // Active Room BOQ Subtotal
  const activeRoomSubtotal = activeRoomMoodboardItems.reduce(
    (sum, item) => sum + (item.materialRate + item.labourRate) * item.quantity,
    0
  );

  // PDF Dossier Calculation Helpers
  const targetPdfItems =
    pdfRoomSelection === 'ACTIVE_ROOM'
      ? moodboardItems.filter((i) => i.roomId === activeRoomId)
      : moodboardItems;

  const pdfMaterialTotal = targetPdfItems.reduce(
    (sum, item) => sum + item.materialRate * item.quantity,
    0
  );
  const pdfLabourTotal = targetPdfItems.reduce(
    (sum, item) => sum + item.labourRate * item.quantity,
    0
  );
  const pdfSubtotal = pdfMaterialTotal + pdfLabourTotal;
  const pdfMgmtFee = Math.round(pdfSubtotal * 0.1);
  const pdfGst = Math.round((pdfSubtotal + pdfMgmtFee) * 0.18);
  const pdfGrandTotal = pdfSubtotal + pdfMgmtFee + pdfGst;
  const pdfVisualGalleryItems = targetPdfItems.filter((i) => !!i.image);

  // Dedicated Ultra-Luxury Presentation PDF Document Renderer
  const renderLuxuryPdfDocument = (isModalPreview = false) => {
    return (
      <div
        id={!isModalPreview ? "piqqe-luxury-pdf-document" : undefined}
        className={`w-full p-6 sm:p-10 transition-colors ${
          pdfTheme === 'DARK_GOLD'
            ? 'bg-[#091518] text-[#FAF7F2]'
            : 'bg-[#FAF7F2] text-[#1B1B1F]'
        }`}
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
      >
        {/* RUNNING LUXURY BRAND HEADER */}
        <div
          className={`flex items-center justify-between pb-4 border-b ${
            pdfTheme === 'DARK_GOLD' ? 'border-[#B8924A]/40' : 'border-[#B8924A]/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#B8924A] to-[#6A5223] flex items-center justify-center font-serif text-white font-bold text-xl shadow-md border border-white/20">
              P
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-tight text-[#B8924A] leading-none">
                PIQQE BESPOKE ARCHITECTURE
              </h1>
              <span
                className={`text-[10px] uppercase tracking-widest block mt-0.5 ${
                  pdfTheme === 'DARK_GOLD' ? 'text-white/60' : 'text-neutral-600'
                }`}
              >
                Turnkey Interior Architecture &amp; Precision BOQ Dossier
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#B8924A]/20 text-[#B8924A] border border-[#B8924A]/40 uppercase tracking-wider inline-block">
              Turnkey Client Dossier
            </span>
            <span
              className={`block text-[10px] font-mono mt-1 ${
                pdfTheme === 'DARK_GOLD' ? 'text-white/50' : 'text-neutral-500'
              }`}
            >
              REF: PIQQE-CAD-2026-982 • CONFIDENTIAL
            </span>
          </div>
        </div>

        {/* PROJECT & CLIENT METADATA DOSSIER BAR */}
        <div
          className={`my-5 p-4 sm:p-5 rounded-2xl border grid grid-cols-2 md:grid-cols-4 gap-4 ${
            pdfTheme === 'DARK_GOLD'
              ? 'bg-[#0E2024] border-[#1F4E5A]'
              : 'bg-white border-[#E4DED3] shadow-xs'
          }`}
        >
          <div>
            <span
              className={`text-[9px] uppercase font-bold tracking-wider block ${
                pdfTheme === 'DARK_GOLD' ? 'text-[#B8924A]' : 'text-[#8E6E32]'
              }`}
            >
              Project Dossier
            </span>
            <h2 className="font-serif text-sm font-bold truncate mt-0.5">
              {studioState.project.name || 'Penthouse Luxury Suite'}
            </h2>
            <span
              className={`text-[11px] block ${
                pdfTheme === 'DARK_GOLD' ? 'text-white/60' : 'text-neutral-500'
              }`}
            >
              {studioState.project.city || 'Sector 150, Noida Expressway'}
            </span>
          </div>

          <div>
            <span
              className={`text-[9px] uppercase font-bold tracking-wider block ${
                pdfTheme === 'DARK_GOLD' ? 'text-[#B8924A]' : 'text-[#8E6E32]'
              }`}
            >
              Client Representative
            </span>
            <p className="font-serif text-sm font-bold truncate mt-0.5">
              {studioState.project.clientName || 'Vikram & Ananya Malhotra'}
            </p>
            <span
              className={`text-[11px] block ${
                pdfTheme === 'DARK_GOLD' ? 'text-white/60' : 'text-neutral-500'
              }`}
            >
              Verified Homeowner Account
            </span>
          </div>

          <div>
            <span
              className={`text-[9px] uppercase font-bold tracking-wider block ${
                pdfTheme === 'DARK_GOLD' ? 'text-[#B8924A]' : 'text-[#8E6E32]'
              }`}
            >
              Scope &amp; Carpet Area
            </span>
            <p className="text-xs font-semibold mt-0.5">
              {studioState.project.propertyType || 'Penthouse'} •{' '}
              {pdfRoomSelection === 'ACTIVE_ROOM'
                ? activeRoom.name
                : `${studioState.rooms.length} Spatial Rooms`}
            </p>
            <span
              className={`text-[11px] font-mono block ${
                pdfTheme === 'DARK_GOLD' ? 'text-white/60' : 'text-neutral-500'
              }`}
            >
              {pdfRoomSelection === 'ACTIVE_ROOM'
                ? `${activeRoom.areaSqFt} sq.ft carpet`
                : `${studioState.project.carpetAreaSqFt || 2450} sq.ft carpet`}
            </span>
          </div>

          <div>
            <span
              className={`text-[9px] uppercase font-bold tracking-wider block ${
                pdfTheme === 'DARK_GOLD' ? 'text-[#B8924A]' : 'text-[#8E6E32]'
              }`}
            >
              Turnkey Estimate Target
            </span>
            <p className="font-mono text-sm font-bold text-[#B8924A] mt-0.5">
              ₹{(pdfGrandTotal / 100000).toFixed(2)} Lakhs Total
            </p>
            <span
              className={`text-[11px] block ${
                pdfTheme === 'DARK_GOLD' ? 'text-emerald-400' : 'text-emerald-700'
              }`}
            >
              Timeline: {studioState.project.targetDays || 60} Days
            </span>
          </div>
        </div>

        {/* SECTION 1: ARCHITECTURAL 2D BLUEPRINT & SPATIAL PLAN */}
        {pdfIncludeBlueprint && (
          <div className="mb-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#B8924A]" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-[#B8924A]">
                  1. Architectural CAD Blueprint &amp; Spatial Planning
                </h3>
              </div>
              <span className="text-[10px] font-mono opacity-60">
                Scale: 1:50 Architectural Metric
              </span>
            </div>

            <div
              className={`p-4 rounded-2xl border grid grid-cols-1 md:grid-cols-3 gap-4 items-center ${
                pdfTheme === 'DARK_GOLD'
                  ? 'bg-[#0E2024] border-[#1F4E5A]'
                  : 'bg-white border-[#E4DED3]'
              }`}
            >
              {/* Floor Plan Blueprint Graphic */}
              <div className="md:col-span-2 h-56 rounded-xl overflow-hidden border border-[#B8924A]/30 bg-black/50 relative flex items-center justify-center p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SAMPLE_FLOOR_PLAN_SVG}
                  alt="Architectural CAD Blueprint"
                  className="w-full h-full object-contain pointer-events-none"
                />
                <span className="absolute bottom-2 right-2 bg-black/80 text-[8px] font-mono px-2 py-0.5 rounded text-emerald-400 border border-emerald-500/30">
                  CAD VECTOR CERTIFIED
                </span>
              </div>

              {/* Spatial Scope Checklist */}
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#B8924A] block">
                    {pdfRoomSelection === 'ACTIVE_ROOM' ? activeRoom.name : 'Master Residence Scope'}
                  </span>
                  <p className="text-[11px] opacity-75 mt-0.5">
                    {pdfRoomSelection === 'ACTIVE_ROOM'
                      ? `${activeRoom.dimensions} • ${activeRoom.areaSqFt} sq.ft carpet`
                      : `${studioState.rooms.length} Rooms • ${studioState.project.carpetAreaSqFt || 2450} sq.ft`}
                  </p>
                </div>

                <div className="space-y-1.5 pt-1">
                  {[
                    'Flooring: Italian Carrara Statuario Vein Matching',
                    'Ceiling: Saint-Gobain Gyproc + 3000K Magnetic Track',
                    'Joinery: 18mm BWP HDHMR + Anti-Scratch Acrylic',
                    'Hardware: Blum Soft-Close 110° + Hafele Channels',
                    'Soft Furnishing: Tactile Bouclé & Motorized Sheers',
                  ].map((trade, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="opacity-85">{trade}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: CURATED MOODBOARD VISUAL PALETTE & FINISH CHIPS */}
        {pdfIncludeMoodboard && (
          <div className="mb-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#B8924A]" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-[#B8924A]">
                  2. Curated Moodboard Visuals &amp; Material Finish Palette
                </h3>
              </div>
              <span className="text-[10px] font-mono opacity-60">
                {pdfVisualGalleryItems.length} Key Finishes Specified
              </span>
            </div>

            {/* Visual Image Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {pdfVisualGalleryItems.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl border overflow-hidden p-2.5 space-y-2 ${
                    pdfTheme === 'DARK_GOLD'
                      ? 'bg-[#0E2024] border-[#1F4E5A]'
                      : 'bg-white border-[#E4DED3] shadow-xs'
                  }`}
                >
                  <div className="h-28 w-full rounded-lg overflow-hidden border border-current/15 bg-black/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="px-1.5 py-0.2 rounded text-[8px] font-mono uppercase font-bold bg-[#B8924A]/20 text-[#B8924A] border border-[#B8924A]/30">
                      {item.productCategory}
                    </span>
                    <h4 className="font-serif text-xs font-bold truncate mt-1">
                      {item.name}
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-500 block mt-0.5">
                      Supply: ₹{item.materialRate.toLocaleString('en-IN')}/{item.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Material Finish Swatches */}
            <div
              className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                pdfTheme === 'DARK_GOLD'
                  ? 'bg-[#0E2024] border-[#1F4E5A]'
                  : 'bg-white border-[#E4DED3]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#B8924A]" />
                <span className="text-xs font-bold">Standard Finish Swatch Chips:</span>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                {[
                  { hex: '#B8924A', name: 'Imperial Warm Brass', role: 'Profile & Metal Accents' },
                  { hex: '#F6F5F2', name: 'Statuario White', role: 'Carrara Bookmatch Veins' },
                  { hex: '#3A2E26', name: 'Deep Smoked Oak', role: 'Fluted TV Console Louvers' },
                  { hex: '#D6CFC4', name: 'Warm Greige Mineral', role: 'Tactile Wall Texture' },
                ].map((sw, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-full border border-black/30 shadow-xs shrink-0"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <div>
                      <span className="text-[10px] font-bold block leading-tight">{sw.name}</span>
                      <span className="text-[9px] font-mono opacity-60 block">{sw.hex}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: ITEMIZED BILL OF QUANTITIES (BOQ) */}
        {pdfIncludeBOQ && (
          <div className="mb-6 space-y-3 pdf-page-break print:break-before-page">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#B8924A]" />
                <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-[#B8924A]">
                  3. Executive Itemized Bill of Quantities (BOQ)
                </h3>
              </div>
              <span className="text-[10px] font-mono opacity-60">
                {targetPdfItems.length} Line Items Specified
              </span>
            </div>

            <div
              className={`rounded-2xl border overflow-hidden ${
                pdfTheme === 'DARK_GOLD'
                  ? 'bg-[#0E2024] border-[#1F4E5A]'
                  : 'bg-white border-[#E4DED3]'
              }`}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr
                      className={`text-[9px] uppercase font-mono tracking-wider border-b ${
                        pdfTheme === 'DARK_GOLD'
                          ? 'bg-[#132F36] text-[#B8924A] border-[#1F4E5A]'
                          : 'bg-[#F2ECE1] text-[#8E6E32] border-[#E4DED3]'
                      }`}
                    >
                      <th className="py-2.5 px-3">Item &amp; Preview</th>
                      <th className="py-2.5 px-3">Category &amp; Trade</th>
                      <th className="py-2.5 px-3">Core Material Specification</th>
                      <th className="py-2.5 px-3">Craftsmanship &amp; Labour</th>
                      <th className="py-2.5 px-2 text-center">Qty</th>
                      <th className="py-2.5 px-2 text-right">Supply Rate</th>
                      <th className="py-2.5 px-2 text-right">Labour Rate</th>
                      <th className="py-2.5 px-3 text-right">Turnkey Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {targetPdfItems.map((item, idx) => {
                      const lineTotal = (item.materialRate + item.labourRate) * item.quantity;
                      const roomObj = studioState.rooms.find((r) => r.id === item.roomId);
                      return (
                        <tr
                          key={item.id}
                          className={`${
                            idx % 2 === 0
                              ? pdfTheme === 'DARK_GOLD'
                                ? 'bg-[#0E2024]'
                                : 'bg-white'
                              : pdfTheme === 'DARK_GOLD'
                                ? 'bg-[#091518]'
                                : 'bg-[#FAF7F2]'
                          }`}
                        >
                          {/* Item Code & Preview */}
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              {item.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-9 h-9 rounded-md object-cover border border-current/20 shrink-0"
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-md bg-white/10 flex items-center justify-center text-[10px] font-bold">
                                  ITM
                                </div>
                              )}
                              <div>
                                <span className="text-[9px] font-mono text-[#B8924A] block">
                                  ITM-0{idx + 1}
                                </span>
                                <span className="font-serif font-bold text-xs line-clamp-2">
                                  {item.name}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Category & Room */}
                          <td className="py-2.5 px-3">
                            <span className="font-medium block text-xs">{item.mainCategory}</span>
                            <span className="text-[10px] opacity-60 block">
                              {roomObj?.name || 'Grand Living'}
                            </span>
                          </td>

                          {/* Core Material Specification */}
                          <td className="py-2.5 px-3 text-[11px] leading-relaxed max-w-[200px]">
                            {item.productComponent}
                          </td>

                          {/* Service & Labour */}
                          <td className="py-2.5 px-3 text-[11px] leading-relaxed max-w-[180px] opacity-80">
                            {item.serviceComponent}
                          </td>

                          {/* Qty & Unit */}
                          <td className="py-2.5 px-2 text-center font-mono font-bold text-xs">
                            {item.quantity}
                            <span className="block text-[9px] font-normal opacity-60">
                              {item.unit}
                            </span>
                          </td>

                          {/* Supply Rate */}
                          <td className="py-2.5 px-2 text-right font-mono text-xs">
                            ₹{item.materialRate.toLocaleString('en-IN')}
                          </td>

                          {/* Labour Rate */}
                          <td className="py-2.5 px-2 text-right font-mono text-xs">
                            ₹{item.labourRate.toLocaleString('en-IN')}
                          </td>

                          {/* Line Total */}
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-xs text-[#B8924A]">
                            ₹{lineTotal.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 4: FINANCIAL INVESTMENT SCHEDULE & WARRANTIES */}
        <div className="mb-6 space-y-3 print-avoid-break">
          <div
            className={`p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-5 ${
              pdfTheme === 'DARK_GOLD'
                ? 'bg-[#0E2024] border-[#1F4E5A]'
                : 'bg-white border-[#E4DED3] shadow-xs'
            }`}
          >
            {/* Left: Quality Assurances */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                Turnkey Execution &amp; Material Warranty Standards
              </span>
              <ul className="space-y-1.5 text-xs">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>10-Year Factory Warranty on HDHMR Structural Joinery</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>100% Calibrated BWP Moisture-Resistant HDHMR &amp; Merino Acrylic</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>8-Stage Diamond Pad Italian Mirror Polish with Tenax Stain Sealer</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Guaranteed Handover Timeline: {studioState.project.targetDays || 60} Days</span>
                </li>
              </ul>
            </div>

            {/* Right: Financial Breakdown */}
            <div className="space-y-1.5 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block mb-1">
                Turnkey Financial Investment Schedule
              </span>
              <div className="flex items-center justify-between text-xs opacity-80">
                <span>Material Supply Subtotal:</span>
                <span className="font-mono">₹{pdfMaterialTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs opacity-80">
                <span>Labour &amp; Installation Subtotal:</span>
                <span className="font-mono">₹{pdfLabourTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs opacity-80">
                <span>Design &amp; PM Supervision (10%):</span>
                <span className="font-mono">₹{pdfMgmtFee.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs opacity-80">
                <span>Statutory GST (18%):</span>
                <span className="font-mono">₹{pdfGst.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-current/20 flex items-center justify-between text-sm font-bold">
                <span className="text-[#B8924A]">Grand Turnkey Investment Total:</span>
                <span className="font-mono text-emerald-500 text-base font-bold">
                  ₹{pdfGrandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5: LEGAL SIGN-OFF & CERTIFICATION BLOCKS */}
        {pdfIncludeSignoff && (
          <div className="pt-4 border-t border-current/20 grid grid-cols-2 gap-6 print-avoid-break">
            <div
              className={`p-4 rounded-xl border ${
                pdfTheme === 'DARK_GOLD'
                  ? 'bg-[#0E2024] border-[#1F4E5A]'
                  : 'bg-white border-[#E4DED3]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-[#B8924A]">
                  Lead Architect Certification
                </span>
                <span className="px-2 py-0.5 rounded text-[8px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  VERIFIED
                </span>
              </div>
              <p className="text-[11px] opacity-75">
                Certified that specifications, spatial dimensions, and factory rates align with
                PIQQE Turnkey Architectural Standards.
              </p>
              <div className="mt-4 pt-2 border-t border-current/20 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold block">
                    {studioState.profile.fullName || 'Lead Architect'}
                  </span>
                  <span className="text-[10px] opacity-60">
                    Principal Architect, PIQQE Verified Studio
                  </span>
                </div>
                <div className="text-right text-[10px] opacity-60">
                  <span>21 Nov 2026</span>
                </div>
              </div>
            </div>

            <div
              className={`p-4 rounded-xl border ${
                pdfTheme === 'DARK_GOLD'
                  ? 'bg-[#0E2024] border-[#1F4E5A]'
                  : 'bg-white border-[#E4DED3]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-[#B8924A]">
                  Homeowner Client Acceptance
                </span>
                <span className="px-2 py-0.5 rounded text-[8px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  CLIENT SIGN-OFF
                </span>
              </div>
              <p className="text-[11px] opacity-75">
                Approved for procurement, factory fabrication, and site mobilization as per itemized
                specification schedule.
              </p>
              <div className="mt-4 pt-2 border-t border-current/20 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold block">
                    {studioState.project.clientName || 'Vikram & Ananya Malhotra'}
                  </span>
                  <span className="text-[10px] opacity-60">Homeowner / Authorized Signatory</span>
                </div>
                <div className="text-right text-[10px] opacity-60">
                  <span>Date: ________________</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RUNNING LUXURY FOOTER */}
        <div className="mt-6 pt-3 border-t border-current/20 flex items-center justify-between text-[10px] opacity-60 font-mono">
          <span>PIQQE Bespoke Architectural Dossier • Ref: PIQQE-LUX-2026-982</span>
          <span>Generated for {studioState.project.clientName} • https://piqqe.com</span>
        </div>
      </div>
    );
  };


  return (
    <>
      <div className="h-screen flex flex-col bg-[#0A181B] text-[#FAF7F2] font-sans overflow-hidden select-none print:hidden print-screen-container">

      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#B8924A] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-2xl border border-white/20 animate-in fade-in slide-in-from-top-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-white" />
          <span>{notification}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. TOP STUDIO HEADER (PROJECT METADATA, MODE SWITCHER & QUICK ACTIONS)     */}
      {/* ========================================================================= */}
      <header className="h-14 bg-[#0F262C] border-b border-[#1F4E5A] px-3 sm:px-4 flex items-center justify-between shrink-0 z-30 gap-1.5 md:gap-3">
        {/* Left: Brand, Projects Hub Back-Link, Platform Menu, & Project Name */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center shrink-0 group" title="Return to Home">
            <div className="w-8 h-8 rounded-lg bg-[#1F4E5A] text-[#B8924A] flex items-center justify-center font-serif font-bold text-base shadow-xs group-hover:bg-[#15363E] transition-all">
              P
            </div>
          </Link>

          {/* Return to Projects Hub Button */}
          <Link
            href="/studio/projects"
            className="px-2 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white/90 flex items-center gap-1.5 transition-all shrink-0"
            title="Projects Hub (Presales • DOP • Execution)"
          >
            <Layers className="w-3.5 h-3.5 text-[#B8924A]" />
            <span className="hidden xl:inline">Projects</span>
          </Link>

          {/* Platform Routing Menu Dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setIsPlatformNavOpen(!isPlatformNavOpen)}
              className="px-2 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white/80 hover:text-white flex items-center gap-1 transition-all cursor-pointer"
              title="Platform Routing Menu"
            >
              <Menu className="w-3.5 h-3.5 text-[#B8924A]" />
              <span className="hidden sm:inline">Menu</span>
              <ChevronDown className="w-3 h-3 text-white/40" />
            </button>

            {isPlatformNavOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-[#0E2024] border border-[#1F4E5A] rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-2 border-b border-white/10 px-2">
                  <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider">
                    Platform Routing
                  </span>
                  <button
                    onClick={() => setIsPlatformNavOpen(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-1 pt-2">
                  <Link
                    href="/"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Home className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div className="font-bold">Home Page</div>
                      <div className="text-[10px] text-white/40">PIQQE Platform</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/projects"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Layers className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div className="font-bold">Projects Hub</div>
                      <div className="text-[10px] text-white/40">Presales • DOP • Execution</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/review"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Eye className="w-4 h-4 text-amber-300" />
                    <div>
                      <div className="font-bold">Client Review Portal</div>
                      <div className="text-[10px] text-white/40">Homeowner Feedback &amp; Approvals</div>
                    </div>
                  </Link>

                  <div className="h-px bg-white/10 my-1" />

                  <Link
                    href="/app/leads"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div className="font-bold">Lead Marketplace</div>
                      <div className="text-[10px] text-white/40">Buy Verified Luxury Client Leads</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/hire-person"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-bold">Hire Professionals</div>
                      <div className="text-[10px] text-white/40">3D Visualisers &amp; Contractors</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/create-jobs"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="font-bold">Post Tenders / Jobs</div>
                      <div className="text-[10px] text-white/40">Carpentry, Civil &amp; MEP Tenders</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/my-leads"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <ShieldCheck className="w-4 h-4 text-teal-400" />
                    <div>
                      <div className="font-bold">My Claimed Leads</div>
                      <div className="text-[10px] text-white/40">Track Active Leads</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/wallet"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Wallet className="w-4 h-4 text-yellow-400" />
                    <div>
                      <div className="font-bold">Studio Wallet</div>
                      <div className="text-[10px] text-white/40">Lead Credits &amp; Escrow</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/insights"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <TrendingUp className="w-4 h-4 text-sky-400" />
                    <div>
                      <div className="font-bold">Marketplace Insights</div>
                      <div className="text-[10px] text-white/40">City Demand Analytics</div>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="h-5 w-px bg-white/10 shrink-0 hidden sm:block" />

          {/* Project Title & Metadata (Strictly Constrained: Never Wraps or Overflows) */}
          <div className="flex flex-col justify-center min-w-0 max-w-[130px] sm:max-w-[170px] md:max-w-[210px] xl:max-w-[260px] overflow-hidden">
            <div className="flex items-center gap-1.5 min-w-0 overflow-hidden whitespace-nowrap">
              <span
                className="font-serif text-xs sm:text-sm font-bold text-white tracking-tight truncate min-w-0 block"
                title={studioState.project.name}
              >
                {studioState.project.name}
              </span>
              <button
                onClick={() => setIsVersionModalOpen(true)}
                className="text-[9px] font-mono font-bold bg-[#1F4E5A] text-teal-200 border border-teal-400/40 px-1.5 py-0.2 rounded shrink-0 flex items-center gap-1 hover:bg-[#15363E] transition-all cursor-pointer"
                title="Manage Proposal Versions &amp; Audit History"
              >
                <History className="w-2.5 h-2.5 text-[#B8924A]" />
                <span>{currentVersion}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-white/60 min-w-0 overflow-hidden whitespace-nowrap leading-none mt-0.5">
              <span className="truncate">{studioState.project.carpetAreaSqFt} sq.ft</span>
              <span>•</span>
              <span className="text-emerald-400 font-mono font-semibold shrink-0">
                ₹{(grandTurnkeyTotal / 100000).toFixed(1)}L
              </span>
            </div>
          </div>
        </div>

        {/* Center: Triple View Mode Switcher (Canvas ⇄ Moodboard ⇄ BOQ) */}
        <div className="flex items-center bg-[#091518] p-1 rounded-xl border border-white/15 text-xs shrink-0">
          <button
            onClick={() => {
              setViewMode('CANVAS');
              showNotification('Switched to 2D Floor Plan Canvas');
            }}
            className={`px-2 sm:px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'CANVAS'
                ? 'bg-[#1F4E5A] text-white shadow-xs'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#B8924A]" />
            <span className="hidden md:inline">2D Floor Plan</span>
            <span className="md:hidden">2D</span>
          </button>

          <button
            onClick={() => {
              setViewMode('MOODBOARD');
              showNotification(`Viewing ${activeRoom.name} Canva Moodboard`);
            }}
            className={`px-2 sm:px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer relative ${
              viewMode === 'MOODBOARD'
                ? 'bg-[#1F4E5A] text-white shadow-xs'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">Moodboard</span>
            <span className="md:hidden">Board</span>
            <span className="bg-[#B8924A] text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold">
              {activePageCanvasElements.length}
            </span>
          </button>

          <button
            onClick={() => {
              setViewMode('BOQ');
              showNotification('Viewing Live Automated BOQ Sheet');
            }}
            className={`px-2 sm:px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'BOQ'
                ? 'bg-[#1F4E5A] text-white shadow-xs'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">Automated BOQ</span>
            <span className="md:hidden">BOQ</span>
            <span className="text-[10px] text-emerald-300 font-mono">
              ₹{(grandTurnkeyTotal / 100000).toFixed(1)}L
            </span>
          </button>
        </div>

        {/* Right: Quick Action Buttons (Gallery, Client Review, Client Share, Dual Chat, Room PDF) */}
        <div className="flex items-center gap-1 sm:gap-1.5 xl:gap-2 shrink-0">
          {/* Room-wise PDF Presentation Download Trigger */}
          <button
            onClick={() => setIsPdfPreviewOpen(true)}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:opacity-95 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
            title="Export Room-wise PDF Presentation for Client"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Room PDF</span>
          </button>

          {/* Client Review Portal Link */}
          <Link
            href="/studio/review"
            className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-[#B8924A]/40 text-xs font-semibold text-white/90 flex items-center gap-1 transition-all"
            title="Open Client-Facing Review Portal"
          >
            <Eye className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden xl:inline">Review</span>
          </Link>

          {/* Open Gallery Drawer */}
          <button
            onClick={() => setIsGalleryOpen(true)}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all cursor-pointer"
            title="Open Factory Gallery &amp; BOQ Catalog"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Gallery</span>
          </button>

          {/* Share with Client Modal Trigger */}
          <button
            onClick={() => setIsShareModalOpen(true)}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/90 flex items-center gap-1 transition-all cursor-pointer"
            title="Share with Client"
          >
            <Share2 className="w-3.5 h-3.5 text-[#B8924A]" />
            <span className="hidden sm:inline">Share</span>
          </button>

          {/* Dual Chat Trigger */}
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`px-2 sm:px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all relative cursor-pointer ${
              isChatOpen
                ? 'bg-[#1F4E5A] border-[#B8924A] text-white'
                : 'border-white/20 bg-white/5 hover:bg-white/10 text-white/90'
            }`}
            title="Open Team &amp; Client WhatsApp Chat"
          >
            <MessageSquare className="w-3.5 h-3.5 text-teal-300" />
            <span className="hidden sm:inline">Chat</span>
            <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
          </button>

          <Link
            href="/studio/onboarding"
            className="p-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all shrink-0"
            title="Edit Setup Parameters"
          >
            <Pencil className="w-3.5 h-3.5 text-[#B8924A]" />
          </Link>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN 3-ZONE WORKSPACE: LEFT (ROOM SCOPE) + CENTER (MODE) + DRAWERS     */}
      {/* ========================================================================= */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* ======================================================================= */}
        {/* LEFT COLUMN: ROOM SELECTOR & SCOPE MATRIX (COLLAPSIBLE & RESIZABLE)    */}
        {/* ======================================================================= */}
        {isLeftPanelCollapsed ? (
          <aside className="w-12 bg-[#0E2024] border-r border-[#1F4E5A] flex flex-col items-center py-3 shrink-0 select-none z-20">
            <button
              onClick={() => setIsLeftPanelCollapsed(false)}
              className="p-2 rounded-xl bg-[#1F4E5A]/70 hover:bg-[#1F4E5A] text-[#B8924A] hover:text-white transition-all shadow-xs"
              title="Expand Room Scope Panel"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="mt-5 flex flex-col items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-[#1F4E5A] text-[#B8924A] text-[10px] font-bold flex items-center justify-center">
                {studioState.rooms.length}
              </span>
              <div className="w-5 h-px bg-white/10" />
              <button
                onClick={() => handleCaptureRoomSnapshot(activeRoom.id)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-[#B8924A] transition-all"
                title="Capture Room Snapshot"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <div className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-mono uppercase tracking-widest text-white/40 py-2 truncate max-h-36">
                {activeRoom.name}
              </div>
            </div>
          </aside>
        ) : (
          <aside
            style={{ width: `${leftPanelWidth}px` }}
            className="bg-[#0E2024] border-r border-[#1F4E5A] flex flex-col shrink-0 overflow-y-auto relative select-none z-20"
          >
            {/* Draggable Resizer Handle on right border (ChatGPT style) */}
            <div
              onMouseDown={handleLeftPanelResizeMouseDown}
              className="absolute top-0 right-0 bottom-0 w-2 cursor-col-resize hover:bg-[#B8924A]/60 active:bg-[#B8924A] transition-colors z-30 group flex items-center justify-center"
              title="Drag to resize room scope panel"
            >
              <div className="w-0.5 h-8 bg-white/20 group-hover:bg-[#B8924A] rounded-full" />
            </div>

            {/* Active Room Header & Collapse Button */}
            <div className="p-3.5 border-b border-[#1F4E5A] bg-[#091518] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setIsLeftPanelCollapsed(true)}
                    className="p-1 rounded-md hover:bg-white/10 text-white/60 hover:text-[#B8924A] transition-all"
                    title="Minimize Room Panel (ChatGPT style)"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A]">
                    Selected Spatial Room
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-black/40 px-2 py-0.5 rounded">
                  {activeRoom.dimensions}
                </span>
              </div>
              <h2 className="font-serif text-base font-bold text-white truncate pl-1">
                {activeRoom.name}
              </h2>

              {/* Room Snapshot Button */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleCaptureRoomSnapshot(activeRoom.id)}
                  className="w-full py-2 px-3 rounded-lg bg-[#1F4E5A] hover:bg-[#15363E] text-white text-xs font-bold flex items-center justify-center gap-2 border border-[#B8924A]/30 shadow-xs transition-all"
                >
                  <Camera className="w-3.5 h-3.5 text-[#B8924A]" />
                  <span>Capture Room Snapshot</span>
                </button>
              </div>
            </div>

            {/* Room Selector Pills */}
            <div className="p-3 border-b border-[#1F4E5A] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 block px-1">
                Project Rooms ({studioState.rooms.length})
              </span>
              <div className="space-y-1">
                {studioState.rooms.map((room) => {
                  const isSelected = room.id === activeRoomId;
                  const roomItemCount = moodboardItems.filter((m) => m.roomId === room.id).length;
                  return (
                    <button
                      key={room.id}
                      onClick={() => handleSelectRoom(room)}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${isSelected
                        ? 'bg-[#1F4E5A] border-[#B8924A] text-white font-bold shadow-xs'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#B8924A]' : 'bg-white/30'}`} />
                        <span className="truncate">{room.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <span className="text-[10px] text-white/50">{room.areaSqFt} sq.ft</span>
                        {roomItemCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-[#B8924A] text-white text-[9px] font-bold">
                            {roomItemCount}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SCOPE OF WORK MATRIX FOR ACTIVE ROOM */}
            <div className="p-3.5 space-y-3 flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                    Scope of Work Checklist
                  </span>
                  <span className="text-[11px] text-white/70">
                    Select trades to cater for {activeRoom.name}:
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                {[
                  { key: 'flooringAndTiling', label: 'Flooring & Natural Stone', icon: Grid },
                  { key: 'falseCeilingAndElectrical', label: 'False Ceiling & Lighting', icon: Sparkles },
                  { key: 'customMillwork', label: 'Custom Millwork & Wardrobes', icon: Hammer },
                  { key: 'looseFurniture', label: 'Loose Furniture & Seating', icon: Palette },
                  { key: 'wallPanellingAndFinishes', label: 'Wall Panelling & Paint', icon: Square },
                  { key: 'civilAndDemolition', label: 'Civil Alteration & Demolition', icon: Compass },
                  { key: 'softFurnishings', label: 'Curtains & Soft Furnishings', icon: Layers },
                  { key: 'hvacAndAutomation', label: 'HVAC Ducting & Smart Lighting', icon: Zap },
                ].map((scope) => {
                  const isChecked = !!activeRoomScope[scope.key as keyof RoomScope];
                  const Icon = scope.icon;
                  return (
                    <div
                      key={scope.key}
                      onClick={() => toggleRoomScopeItem(scope.key as keyof RoomScope)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${isChecked
                        ? 'bg-[#132F36] border-[#1F4E5A] text-white'
                        : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`p-1 rounded-md ${isChecked ? 'bg-[#1F4E5A] text-[#B8924A]' : 'bg-white/10 text-white/40'}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[11px] font-medium">{scope.label}</span>
                      </div>
                      <div className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${isChecked ? 'bg-[#B8924A] border-[#B8924A] text-white' : 'border-white/30'
                        }`}>
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Scope Summary Pill */}
              <div className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/60">Room Budget Subtotal:</span>
                  <span className="font-mono font-bold text-[#B8924A]">₹{activeRoomSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-white/60">Moodboard Items:</span>
                  <span className="font-bold text-white">{activeRoomMoodboardItems.length} active</span>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* ======================================================================= */}
        {/* CENTER STAGE: 3 VIEWS (2D CANVAS vs CANVA MOODBOARD vs BOQ)             */}
        {/* ======================================================================= */}
        <main className="flex-1 flex flex-col bg-[#061012] relative overflow-hidden studio-dashboard-main">

          {/* ===================================================================== */}
          {/* VIEW 1: 2D FLOOR PLAN CANVAS + RIGHT BRIEFING CALL PANEL              */}
          {/* ===================================================================== */}
          {viewMode === 'CANVAS' && (
            <div className="flex-1 flex overflow-hidden relative">
              {/* LEFT/CENTER: 2D CAD BLUEPRINT VIEWPORT */}
              <div className="flex-1 flex flex-col relative overflow-hidden min-w-0">
                {/* Floating Toolbar */}
                <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
                  <div className="pointer-events-auto bg-[#0E2024]/90 backdrop-blur-md border border-[#1F4E5A] p-1 rounded-xl shadow-lg flex items-center gap-1">
                    {[
                      { id: 'SELECT', label: 'Select Room', icon: MousePointer },
                      { id: 'SNAPSHOT', label: 'Capture Snapshot', icon: Camera },
                      { id: 'PAN', label: 'Pan Canvas', icon: Move },
                      { id: 'MEASURE', label: 'Measure', icon: Compass },
                    ].map((t) => {
                      const Icon = t.icon;
                      const isSel = activeTool === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => {
                            setActiveTool(t.id as any);
                            if (t.id === 'SNAPSHOT') handleCaptureRoomSnapshot(activeRoomId);
                          }}
                          className={`p-2 rounded-lg text-xs transition-all flex items-center gap-1.5 ${isSel
                            ? 'bg-[#1F4E5A] text-[#B8924A] shadow-xs font-bold'
                            : 'text-white/70 hover:text-white hover:bg-white/10'
                            }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="hidden xl:inline text-[11px]">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pointer-events-auto bg-[#0E2024]/90 backdrop-blur-md border border-[#1F4E5A] p-1 rounded-xl shadow-lg flex items-center gap-1 text-xs">
                    <button
                      onClick={() => setZoomLevel((prev) => Math.max(50, prev - 15))}
                      className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono text-[11px] px-2 text-white/90 w-12 text-center">
                      {zoomLevel}%
                    </span>
                    <button
                      onClick={() => setZoomLevel((prev) => Math.min(250, prev + 15))}
                      className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <div className="h-4 w-px bg-white/20 mx-1" />
                    <button
                      onClick={() => setShowGrid(!showGrid)}
                      className={`p-2 rounded-lg transition-all ${showGrid ? 'bg-[#1F4E5A] text-[#B8924A]' : 'text-white/40 hover:text-white'
                        }`}
                      title="Toggle CAD Grid"
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setZoomLevel(100)}
                      className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                      title="Reset View"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Canvas Viewport */}
                <div
                  onMouseMove={handleCanvasMouseMove}
                  className="flex-1 flex items-center justify-center p-8 overflow-auto cursor-crosshair relative"
                  style={{
                    backgroundImage: showGrid
                      ? `linear-gradient(to right, rgba(31, 78, 90, 0.18) 1px, transparent 1px),
                         linear-gradient(to bottom, rgba(31, 78, 90, 0.18) 1px, transparent 1px)`
                      : 'none',
                    backgroundSize: '24px 24px',
                  }}
                >
                  <div
                    className="relative shadow-2xl transition-transform duration-100 ease-out border border-[#1F4E5A] rounded-xl bg-[#091518] overflow-hidden shrink-0"
                    style={{
                      width: '1000px',
                      height: '700px',
                      transform: `scale(${zoomLevel / 100})`,
                      transformOrigin: 'center center',
                    }}
                  >
                    {/* Blueprint Graphic */}
                    <div className="relative w-full h-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={SAMPLE_FLOOR_PLAN_SVG}
                        alt="Architectural CAD Vector Floor Plan"
                        className="w-full h-full object-contain pointer-events-none select-none"
                      />

                      {/* Interactive Clickable Room Overlays */}
                      <div
                        onClick={() => {
                          const r = studioState.rooms.find((rm) => rm.id === 'room_living');
                          if (r) handleSelectRoom(r);
                        }}
                        className={`group absolute top-[80px] left-[80px] w-[480px] h-[300px] border-2 cursor-pointer transition-all ${
                          activeRoomId === 'room_living'
                            ? 'border-[#B8924A] bg-[#B8924A]/20 shadow-xl'
                            : 'border-transparent hover:border-white/40 hover:bg-white/5'
                        }`}
                      >
                        {activeRoomId === 'room_living' ? (
                          <div className="absolute bottom-3 right-3 bg-[#091518]/95 text-[#B8924A] text-[10px] font-mono px-2.5 py-1 rounded-md border border-[#B8924A]/60 shadow-lg flex items-center gap-1.5 pointer-events-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>FOCUSED ROOM (363 sq.ft)</span>
                          </div>
                        ) : (
                          <div className="absolute bottom-3 right-3 bg-black/60 text-white/70 text-[9px] font-mono px-2 py-0.5 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            Click to Focus
                          </div>
                        )}
                      </div>

                      <div
                        onClick={() => {
                          const r = studioState.rooms.find((rm) => rm.id === 'room_dining');
                          if (r) handleSelectRoom(r);
                        }}
                        className={`group absolute top-[80px] left-[580px] w-[340px] h-[240px] border-2 cursor-pointer transition-all ${
                          activeRoomId === 'room_dining'
                            ? 'border-[#B8924A] bg-[#B8924A]/20 shadow-xl'
                            : 'border-transparent hover:border-white/40 hover:bg-white/5'
                        }`}
                      >
                        {activeRoomId === 'room_dining' ? (
                          <div className="absolute bottom-3 right-3 bg-[#091518]/95 text-[#B8924A] text-[10px] font-mono px-2.5 py-1 rounded-md border border-[#B8924A]/60 shadow-lg flex items-center gap-1.5 pointer-events-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>FOCUSED ROOM (174 sq.ft)</span>
                          </div>
                        ) : (
                          <div className="absolute bottom-3 right-3 bg-black/60 text-white/70 text-[9px] font-mono px-2 py-0.5 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            Click to Focus
                          </div>
                        )}
                      </div>

                      <div
                        onClick={() => {
                          const r = studioState.rooms.find((rm) => rm.id === 'room_kitchen');
                          if (r) handleSelectRoom(r);
                        }}
                        className={`group absolute top-[340px] left-[580px] w-[340px] h-[280px] border-2 cursor-pointer transition-all ${
                          activeRoomId === 'room_kitchen'
                            ? 'border-[#B8924A] bg-[#B8924A]/20 shadow-xl'
                            : 'border-transparent hover:border-white/40 hover:bg-white/5'
                        }`}
                      >
                        {activeRoomId === 'room_kitchen' ? (
                          <div className="absolute bottom-3 right-3 bg-[#091518]/95 text-[#B8924A] text-[10px] font-mono px-2.5 py-1 rounded-md border border-[#B8924A]/60 shadow-lg flex items-center gap-1.5 pointer-events-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>FOCUSED ROOM (161 sq.ft)</span>
                          </div>
                        ) : (
                          <div className="absolute bottom-3 right-3 bg-black/60 text-white/70 text-[9px] font-mono px-2 py-0.5 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            Click to Focus
                          </div>
                        )}
                      </div>

                      <div
                        onClick={() => {
                          const r = studioState.rooms.find((rm) => rm.id === 'room_master_bed');
                          if (r) handleSelectRoom(r);
                        }}
                        className={`group absolute top-[400px] left-[80px] w-[340px] h-[220px] border-2 cursor-pointer transition-all ${
                          activeRoomId === 'room_master_bed'
                            ? 'border-[#B8924A] bg-[#B8924A]/20 shadow-xl'
                            : 'border-transparent hover:border-white/40 hover:bg-white/5'
                        }`}
                      >
                        {activeRoomId === 'room_master_bed' ? (
                          <div className="absolute bottom-3 right-3 bg-[#091518]/95 text-[#B8924A] text-[10px] font-mono px-2.5 py-1 rounded-md border border-[#B8924A]/60 shadow-lg flex items-center gap-1.5 pointer-events-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>FOCUSED ROOM (270 sq.ft)</span>
                          </div>
                        ) : (
                          <div className="absolute bottom-3 right-3 bg-black/60 text-white/70 text-[9px] font-mono px-2 py-0.5 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            Click to Focus
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Bar */}
                <footer className="h-9 bg-[#0E2024] border-t border-[#1F4E5A] px-4 flex items-center justify-between text-[11px] text-white/70 shrink-0 z-20">
                  <div className="flex items-center gap-4 min-w-0 truncate">
                    <span className="flex items-center gap-1.5 text-white font-semibold shrink-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      2D Floor Plan Active
                    </span>
                    <span className="hidden sm:inline">•</span>
                    <span className="font-mono text-[#B8924A] hidden sm:inline shrink-0">
                      X: {mouseCoords.x} ft &nbsp; Y: {mouseCoords.y} ft
                    </span>
                    <span className="hidden md:inline">•</span>
                    <span className="truncate hidden md:inline">
                      Focused Room: <strong className="text-white">{activeRoom.name}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => setIsRightBriefingCollapsed(!isRightBriefingCollapsed)}
                      className="text-xs text-white/75 hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Phone className="w-3 h-3 text-[#B8924A]" />
                      <span>{isRightBriefingCollapsed ? 'Open Briefing Form' : 'Hide Briefing Form'}</span>
                    </button>
                    <span className="text-white/20">|</span>
                    <button
                      onClick={() => setViewMode('MOODBOARD')}
                      className="text-xs text-[#B8924A] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Room Moodboard</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </footer>
              </div>

              {/* RIGHT SIDE PANEL: CLIENT BRIEFING CALL FORM (SAME ARCHITECTURE AS MOODBOARD PANEL) */}
              <BriefingCallPanel
                data={briefingData}
                rooms={studioState.rooms}
                isCollapsed={isRightBriefingCollapsed}
                onToggleCollapse={setIsRightBriefingCollapsed}
                panelWidth={rightBriefingWidth}
                onStartResize={handleRightBriefingResizeMouseDown}
                onUpdateData={setBriefingData}
                onSyncToStudio={handleSyncBriefingToStudio}
                onSmartSyncScopes={handleSmartSyncScopes}
                onGenerateAndSendMom={handleSendMomToChat}
                onCompleteHandoverToMoodboard={handleCompleteHandoverToMoodboard}
                onNotify={showNotification}
              />
            </div>
          )}

          {/* ===================================================================== */}
          {/* VIEW 2: CANVA-STYLE FREEFORM INTERACTIVE MOODBOARD (ARTBOARD ENGINE)   */}
          {/* ===================================================================== */}
          {viewMode === 'MOODBOARD' && (
            <div className="flex-1 flex flex-col overflow-hidden">

              {/* ----------------------------------------------------------------- */}
              {/* TOP HEADER ABOVE DESIGN ENVIRONMENT (NO TOOLBAR CLUTTER)          */}
              {/* ----------------------------------------------------------------- */}
              <div className="h-14 bg-[#091518] border-b border-[#1F4E5A] px-4 flex items-center justify-between shrink-0 z-20">
                {/* Left: Active Room Identity & Blueprint crop */}
                <div className="flex items-center gap-3">
                  {isLeftPanelCollapsed && (
                    <button
                      onClick={() => setIsLeftPanelCollapsed(false)}
                      className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-[#B8924A] hover:text-white transition-all mr-1"
                      title="Expand Room Scope Panel"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                  <div className="w-9 h-9 rounded-lg bg-black/50 border border-white/15 overflow-hidden relative shrink-0 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={SAMPLE_FLOOR_PLAN_SVG}
                      alt="Room CAD Blueprint"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-[7px] font-mono px-0.5 rounded text-emerald-400">
                      CAD
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-sm font-bold text-white tracking-tight leading-none">
                        {activeRoom.name}
                      </h2>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30">
                        {activeRoom.dimensions} • {activeRoom.areaSqFt} sq.ft
                      </span>
                    </div>
                    <span className="text-[11px] text-white/50 line-clamp-1 mt-0.5">
                      Active Artboard: {currentRoomPages[activePageIndex]?.title.split(':')[0] || 'Page 1'} — {activePageCanvasElements.length} elements placed
                    </span>
                  </div>
                </div>

                {/* Right: Room Subtotal, Theme switcher, Room PDF button */}
                <div className="flex items-center gap-3">
                  {/* Room Subtotal */}
                  <div className="bg-black/40 px-3 py-1 rounded-xl border border-white/10 flex items-center gap-2">
                    <span className="text-[10px] uppercase text-white/50">Room Subtotal:</span>
                    <span className="font-mono text-sm font-bold text-[#B8924A]">
                      ₹{activeRoomSubtotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Canvas Theme Switcher */}
                  <button
                    onClick={() => {
                      const themes: ('DARK' | 'CREAM' | 'WHITE' | 'SLATE')[] = ['DARK', 'CREAM', 'WHITE', 'SLATE'];
                      const next = themes[(themes.indexOf(artboardTheme) + 1) % themes.length];
                      setArtboardTheme(next);
                      showNotification(`Artboard background: ${next}`);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-all"
                    title="Toggle Canvas Theme (Dark, Cream, White, Slate)"
                  >
                    <Sliders className="w-3.5 h-3.5 text-white/70" />
                    <span className="text-[11px] font-mono">{artboardTheme}</span>
                  </button>

                  {/* Room PDF Presentation Button */}
                  <button
                    onClick={handleDownloadRoomPdf}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                    title="Export Room Presentation PDF"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Room PDF</span>
                  </button>
                </div>
              </div>

              {/* ----------------------------------------------------------------- */}
              {/* MAIN SPLIT: CENTER (CANVAS ARTBOARD) + RIGHT (CANVA DOCK/PANEL)   */}
              {/* ----------------------------------------------------------------- */}
              <div className="flex-1 flex overflow-hidden relative">

                {/* CENTER: FREEFORM CANVA ARTBOARD VIEWPORT */}
                <div
                  ref={canvasArtboardRef}
                  onClick={(e) => {
                    if (e.target === e.currentTarget) setSelectedElementId(null);
                  }}
                  className={`flex-1 overflow-hidden select-none relative transition-colors ${
                    artboardTheme === 'DARK'
                      ? 'bg-[#0B191C] text-white'
                      : artboardTheme === 'CREAM'
                        ? 'bg-[#F7F4EE] text-[#1B1B1F]'
                        : artboardTheme === 'WHITE'
                          ? 'bg-white text-[#1B1B1F]'
                          : 'bg-[#131B1E] text-white'
                  }`}
                  style={{
                    backgroundImage:
                      artboardTheme === 'DARK'
                        ? 'radial-gradient(#1F4E5A 1.2px, transparent 1.2px)'
                        : artboardTheme === 'CREAM'
                          ? 'radial-gradient(#C8BFA8 1.2px, transparent 1.2px)'
                          : artboardTheme === 'WHITE'
                            ? 'radial-gradient(#D5D0C5 1.2px, transparent 1.2px)'
                            : 'radial-gradient(#2A3B40 1.2px, transparent 1.2px)',
                    backgroundSize: '24px 24px',
                  }}
                >
                  {/* Empty State Banner if no elements on this page */}
                  {activePageCanvasElements.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 pointer-events-none">
                      <Palette className="w-12 h-12 opacity-30 mb-3 text-[#B8924A]" />
                      <h3 className="font-serif text-lg font-bold">
                        Page {activePageIndex + 1} Artboard is Blank
                      </h3>
                      <p className="text-xs opacity-75 max-w-sm mt-1">
                        Use the right panel to add materials from Factory Gallery (auto updates BOQ), upload images, or place typography notes.
                      </p>
                      <div className="flex items-center gap-2 pt-4 pointer-events-auto">
                        <button
                          onClick={() => setIsGalleryOpen(true)}
                          className="px-4 py-2 rounded-xl bg-[#B8924A] text-white text-xs font-bold shadow-md"
                        >
                          + Open Factory Gallery
                        </button>
                        <button
                          onClick={() => setIsAddImageModalOpen(true)}
                          className="px-4 py-2 rounded-xl bg-[#1F4E5A] text-white text-xs font-bold"
                        >
                          + Add Image
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FREEFORM DRAGGABLE ELEMENTS LAYER */}
                  {activePageCanvasElements.map((elem) => {
                    const isSelected = selectedElementId === elem.id;

                    // 1. PURE IMAGE ELEMENT (NO CARD, NO BORDER, NO PRICE BOX)
                    if (elem.type === 'IMAGE' && elem.image) {
                      return (
                        <div
                          key={elem.id}
                          style={{
                            position: 'absolute',
                            left: `${elem.x}px`,
                            top: `${elem.y}px`,
                            width: `${elem.width}px`,
                            transform: `rotate(${elem.rotation}deg)`,
                            zIndex: elem.zIndex || 10,
                            cursor: isDragging && isSelected ? 'grabbing' : 'grab',
                          }}
                          onMouseDown={(e) => handleElementMouseDown(e, elem.id)}
                          className={`group select-none transition-shadow ${
                            isSelected
                              ? 'ring-2 ring-[#B8924A] ring-offset-2 ring-offset-transparent shadow-2xl'
                              : 'hover:ring-1 hover:ring-white/40'
                          }`}
                        >
                          {/* PURE IMAGE ONLY */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={elem.image}
                            alt={elem.title || 'Moodboard Visual'}
                            className="w-full h-auto object-contain rounded-lg drop-shadow-xl pointer-events-none select-none block"
                            draggable={false}
                          />

                          {/* Interactive Handles when selected */}
                          {isSelected && (
                            <>
                              {/* Rotation Handle Knob (Top Center) */}
                              <div
                                onMouseDown={(e) => handleRotateHandleMouseDown(e, elem.id)}
                                className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-grab active:cursor-grabbing group/rot z-30"
                                title="Drag to rotate image"
                              >
                                <div className="w-4 h-4 rounded-full bg-[#B8924A] border-2 border-white shadow-md flex items-center justify-center">
                                  <RotateCcw className="w-2.5 h-2.5 text-white" />
                                </div>
                                <div className="w-0.5 h-3 bg-[#B8924A]" />
                              </div>

                              {/* 4 Corner Resize Dots */}
                              <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#B8924A] rounded-full shadow-xs pointer-events-none" />
                              <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#B8924A] rounded-full shadow-xs pointer-events-none" />
                              <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#B8924A] rounded-full shadow-xs pointer-events-none" />
                              <div
                                onMouseDown={(e) => handleResizeHandleMouseDown(e, elem.id)}
                                className="absolute -bottom-2 -right-2 w-4 h-4 bg-[#B8924A] border-2 border-white rounded-full shadow-lg cursor-nwse-resize active:scale-125 transition-transform z-30"
                                title="Drag to resize / zoom image"
                              />
                            </>
                          )}
                        </div>
                      );
                    }

                    // 2. PURE BORDERLESS TEXT ELEMENT (NO BOUNDARY, NO BORDER)
                    if (elem.type === 'TEXT') {
                      return (
                        <div
                          key={elem.id}
                          style={{
                            position: 'absolute',
                            left: `${elem.x}px`,
                            top: `${elem.y}px`,
                            maxWidth: `${elem.width}px`,
                            transform: `rotate(${elem.rotation}deg)`,
                            zIndex: elem.zIndex || 20,
                            cursor: isDragging && isSelected ? 'grabbing' : 'grab',
                          }}
                          onMouseDown={(e) => handleElementMouseDown(e, elem.id)}
                          className={`select-none p-1 transition-all ${
                            isSelected
                              ? 'ring-1 ring-dashed ring-[#B8924A] rounded-xs'
                              : 'hover:ring-1 hover:ring-white/20'
                          }`}
                        >
                          {/* PURE TYPOGRAPHY ONLY */}
                          <div
                            style={{
                              fontFamily: elem.fontFamily || "'Playfair Display', serif",
                              fontSize: `${elem.fontSize || 28}px`,
                              color: elem.color || '#FAF7F2',
                              fontWeight: elem.fontWeight || '700',
                              fontStyle: elem.isItalic ? 'italic' : 'normal',
                              lineHeight: 1.2,
                            }}
                            className="tracking-tight select-none drop-shadow-sm whitespace-pre-wrap"
                          >
                            {elem.text || elem.title || 'Architectural Note'}
                          </div>

                          {isSelected && (
                            <>
                              <div
                                onMouseDown={(e) => handleRotateHandleMouseDown(e, elem.id)}
                                className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-grab active:cursor-grabbing z-30"
                                title="Drag to rotate text"
                              >
                                <div className="w-3.5 h-3.5 rounded-full bg-[#B8924A] border border-white shadow-xs flex items-center justify-center">
                                  <RotateCcw className="w-2 h-2 text-white" />
                                </div>
                                <div className="w-0.5 h-3 bg-[#B8924A]" />
                              </div>
                              <div
                                onMouseDown={(e) => handleResizeHandleMouseDown(e, elem.id)}
                                className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#B8924A] border-2 border-white rounded-full cursor-nwse-resize z-30"
                                title="Drag to resize text width"
                              />
                            </>
                          )}
                        </div>
                      );
                    }

                    // 3. ARROW ELEMENT (ARCHITECTURAL POINTER)
                    if (elem.type === 'ARROW') {
                      return (
                        <div
                          key={elem.id}
                          style={{
                            position: 'absolute',
                            left: `${elem.x}px`,
                            top: `${elem.y}px`,
                            width: `${elem.width}px`,
                            transform: `rotate(${elem.rotation}deg)`,
                            zIndex: elem.zIndex || 15,
                            cursor: isDragging && isSelected ? 'grabbing' : 'grab',
                          }}
                          onMouseDown={(e) => handleElementMouseDown(e, elem.id)}
                          className={`p-1 select-none transition-all ${
                            isSelected ? 'ring-1 ring-dashed ring-[#B8924A]' : 'hover:opacity-90'
                          }`}
                        >
                          <svg
                            viewBox="0 0 100 24"
                            className="w-full h-auto overflow-visible select-none pointer-events-none drop-shadow-md"
                          >
                            {elem.arrowDirection === 'LEFT' ? (
                              <>
                                <line x1="95" y1="12" x2="12" y2="12" stroke={elem.color || '#B8924A'} strokeWidth="2.5" strokeLinecap="round" />
                                <polygon points="12,5 0,12 12,19" fill={elem.color || '#B8924A'} />
                              </>
                            ) : elem.arrowDirection === 'UP' ? (
                              <>
                                <line x1="50" y1="24" x2="50" y2="7" stroke={elem.color || '#B8924A'} strokeWidth="2.5" strokeLinecap="round" />
                                <polygon points="43,7 50,0 57,7" fill={elem.color || '#B8924A'} />
                              </>
                            ) : elem.arrowDirection === 'DOWN' ? (
                              <>
                                <line x1="50" y1="0" x2="50" y2="17" stroke={elem.color || '#B8924A'} strokeWidth="2.5" strokeLinecap="round" />
                                <polygon points="43,17 50,24 57,17" fill={elem.color || '#B8924A'} />
                              </>
                            ) : elem.arrowDirection === 'CURVED_RIGHT' ? (
                              <>
                                <path d="M 5,22 Q 45,2 88,12" fill="none" stroke={elem.color || '#B8924A'} strokeWidth="2.5" strokeLinecap="round" />
                                <polygon points="88,6 100,12 88,18" fill={elem.color || '#B8924A'} />
                              </>
                            ) : (
                              <>
                                <line x1="5" y1="12" x2="88" y2="12" stroke={elem.color || '#B8924A'} strokeWidth="2.5" strokeLinecap="round" />
                                <polygon points="88,5 100,12 88,19" fill={elem.color || '#B8924A'} />
                              </>
                            )}
                          </svg>

                          {isSelected && (
                            <>
                              <div
                                onMouseDown={(e) => handleRotateHandleMouseDown(e, elem.id)}
                                className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-grab active:cursor-grabbing z-30"
                                title="Drag to rotate arrow"
                              >
                                <div className="w-3.5 h-3.5 rounded-full bg-[#B8924A] border border-white shadow-xs flex items-center justify-center">
                                  <RotateCcw className="w-2 h-2 text-white" />
                                </div>
                                <div className="w-0.5 h-3 bg-[#B8924A]" />
                              </div>
                              <div
                                onMouseDown={(e) => handleResizeHandleMouseDown(e, elem.id)}
                                className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#B8924A] border-2 border-white rounded-full cursor-nwse-resize z-30"
                              />
                            </>
                          )}
                        </div>
                      );
                    }

                    // 4. COLOR SWATCH / SHAPE ELEMENT (DISC, PILL, LINE)
                    if (elem.type === 'SWATCH') {
                      return (
                        <div
                          key={elem.id}
                          style={{
                            position: 'absolute',
                            left: `${elem.x}px`,
                            top: `${elem.y}px`,
                            width: `${elem.width}px`,
                            transform: `rotate(${elem.rotation}deg)`,
                            zIndex: elem.zIndex || 12,
                            cursor: isDragging && isSelected ? 'grabbing' : 'grab',
                          }}
                          onMouseDown={(e) => handleElementMouseDown(e, elem.id)}
                          className={`flex flex-col items-center select-none transition-transform ${
                            isSelected
                              ? 'ring-2 ring-[#B8924A] ring-offset-2 ring-offset-transparent'
                              : 'hover:scale-105'
                          }`}
                        >
                          <div
                            className={`shadow-xl border border-white/20 relative ${
                              elem.shapeType === 'RECT'
                                ? 'rounded-xl h-16 w-full'
                                : elem.shapeType === 'LINE'
                                  ? 'h-2 w-full rounded-full'
                                  : 'rounded-full aspect-square w-full'
                            }`}
                            style={{ backgroundColor: elem.colorHex || '#B8924A' }}
                          />
                          {elem.shapeType !== 'LINE' && (
                            <div className="mt-1.5 text-center pointer-events-none select-none">
                              <span className="font-mono text-[9px] font-bold block opacity-90 drop-shadow-xs">
                                {elem.colorHex}
                              </span>
                              {elem.colorName && (
                                <span className="text-[10px] font-serif block opacity-75 max-w-[110px] truncate leading-tight">
                                  {elem.colorName}
                                </span>
                              )}
                            </div>
                          )}

                          {isSelected && (
                            <>
                              <div
                                onMouseDown={(e) => handleRotateHandleMouseDown(e, elem.id)}
                                className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-grab active:cursor-grabbing z-30"
                                title="Drag to rotate swatch"
                              >
                                <div className="w-3.5 h-3.5 rounded-full bg-[#B8924A] border border-white shadow-xs flex items-center justify-center">
                                  <RotateCcw className="w-2 h-2 text-white" />
                                </div>
                                <div className="w-0.5 h-3 bg-[#B8924A]" />
                              </div>
                              <div
                                onMouseDown={(e) => handleResizeHandleMouseDown(e, elem.id)}
                                className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#B8924A] border-2 border-white rounded-full cursor-nwse-resize z-30"
                              />
                            </>
                          )}
                        </div>
                      );
                    }

                    return null;
                  })}

                  {/* Artboard Bottom Bar Overlay */}
                  <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between text-[11px] opacity-75 pointer-events-none pt-2 border-t border-current/15">
                    <div className="flex items-center gap-2">
                      <span>PIQQE Architectural Canvas Presentation</span>
                      <span>•</span>
                      <span>{studioState.project.name}</span>
                    </div>
                    <div>
                      <span>Page {activePageIndex + 1} of {currentRoomPages.length} • Select element to edit in right panel</span>
                    </div>
                  </div>
                </div>

                {/* --------------------------------------------------------------- */}
                {/* RIGHT SIDE PANEL: PAGES DOCK, ADD ELEMENTS & PERMANENT INSPECTOR*/}
                {/* --------------------------------------------------------------- */}
                <aside className="w-80 bg-[#0E2024] border-l border-[#1F4E5A] flex flex-col shrink-0 overflow-y-auto select-none z-20">
                  {/* SECTION 1: ARTBOARD PAGES DOCK */}
                  <div className="p-3.5 border-b border-[#1F4E5A] bg-[#091518]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A]">
                        Artboard Pages
                      </span>
                      <button
                        onClick={handleAddNewPage}
                        className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-emerald-400 text-[11px] font-semibold flex items-center gap-1 border border-white/10 transition-all"
                        title="Add new canvas page"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Page</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {currentRoomPages.map((pg) => {
                        const isPageActive = pg.pageIndex === activePageIndex;
                        return (
                          <button
                            key={pg.pageIndex}
                            onClick={() => {
                              setActivePageIndex(pg.pageIndex);
                              setSelectedElementId(null);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                              isPageActive
                                ? 'bg-[#1F4E5A] text-white border border-[#B8924A]/50 shadow-xs'
                                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/5'
                            }`}
                          >
                            <Layout className="w-3 h-3 text-[#B8924A]" />
                            <span>{pg.title.split(':')[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SECTION 2: ADD ELEMENTS DOCK */}
                  <div className="p-3.5 border-b border-[#1F4E5A] space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                      Add Design Elements
                    </span>

                    {/* Factory Gallery Main Trigger (Connected with BOQ) */}
                    <button
                      onClick={() => setIsGalleryOpen(true)}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white text-xs font-bold flex items-center justify-between shadow-md transition-all group"
                      title="Pick material from factory gallery (auto lands pure image & updates BOQ)"
                    >
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-amber-200 group-hover:scale-110 transition-transform" />
                        <span>Factory Gallery</span>
                      </div>
                      <span className="bg-black/40 text-[9px] px-1.5 py-0.5 rounded text-amber-200 font-mono">
                        Auto BOQ Link
                      </span>
                    </button>

                    {/* Grid of 4 quick element creation buttons */}
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        onClick={() => setIsAddImageModalOpen(true)}
                        className="p-2 rounded-xl bg-[#1F4E5A]/70 hover:bg-[#1F4E5A] text-white text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-all"
                        title="Upload local file or link an image"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-[#B8924A]" />
                        <span>+ Image</span>
                      </button>
                      <button
                        onClick={() => setIsAddTextModalOpen(true)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-all"
                        title="Add pure borderless typography"
                      >
                        <Type className="w-3.5 h-3.5 text-teal-300" />
                        <span>+ Text</span>
                      </button>
                      <button
                        onClick={() => setIsAddArrowModalOpen(true)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-all"
                        title="Add architectural pointer arrow"
                      >
                        <ArrowRight className="w-3.5 h-3.5 text-[#B8924A]" />
                        <span>+ Arrow</span>
                      </button>
                      <button
                        onClick={() => setIsAddSwatchModalOpen(true)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-all"
                        title="Add color swatch chip or shape"
                      >
                        <Palette className="w-3.5 h-3.5 text-amber-300" />
                        <span>+ Swatch</span>
                      </button>
                    </div>
                  </div>

                  {/* SECTION 3: DEDICATED ELEMENT INSPECTOR / EDIT PROPERTIES */}
                  <div className="p-3.5 flex-1 flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A]">
                        Element Inspector
                      </span>
                      {selectedCanvasElement && (
                        <button
                          onClick={() => setSelectedElementId(null)}
                          className="text-[10px] text-white/50 hover:text-white flex items-center gap-1"
                          title="Deselect element"
                        >
                          <X className="w-3 h-3" />
                          <span>Deselect</span>
                        </button>
                      )}
                    </div>

                    {selectedCanvasElement ? (
                      <div className="space-y-3.5 bg-black/30 p-3 rounded-xl border border-white/10">
                        {/* Selected Element Header */}
                        <div className="flex items-center justify-between pb-2 border-b border-white/10">
                          <div className="flex items-center gap-2 truncate">
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#B8924A] text-white uppercase">
                              {selectedCanvasElement.type}
                            </span>
                            <span className="text-xs text-white/90 font-medium truncate max-w-[150px]">
                              {selectedCanvasElement.title || selectedCanvasElement.text || 'Selected Item'}
                            </span>
                          </div>
                          <button
                            onClick={() => handleRemoveCanvasElement(selectedCanvasElement.id)}
                            className="p-1 rounded hover:bg-red-500/20 text-red-300"
                            title="Delete element"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Scale / Size Slider */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-white/60">Scale / Width:</span>
                            <span className="font-mono text-[#B8924A]">{selectedCanvasElement.width}px</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleScaleStep(selectedCanvasElement.id, -20)}
                              className="w-7 h-7 rounded bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center shrink-0"
                              title="Shrink"
                            >
                              -
                            </button>
                            <input
                              type="range"
                              min={60}
                              max={900}
                              value={selectedCanvasElement.width}
                              onChange={(e) => handleUpdateElementProp(selectedCanvasElement.id, 'width', Number(e.target.value))}
                              className="flex-1 accent-[#B8924A] cursor-pointer"
                            />
                            <button
                              onClick={() => handleScaleStep(selectedCanvasElement.id, 20)}
                              className="w-7 h-7 rounded bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center shrink-0"
                              title="Enlarge"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Rotate Controls */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-white/60">Rotation:</span>
                            <span className="font-mono text-[#B8924A]">{selectedCanvasElement.rotation}°</span>
                          </div>
                          <div className="grid grid-cols-3 gap-1 text-center">
                            <button
                              onClick={() => handleRotateStep(selectedCanvasElement.id, -15)}
                              className="py-1 px-2 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-mono flex items-center justify-center gap-1"
                              title="Rotate counter-clockwise 15°"
                            >
                              <RotateCcw className="w-3 h-3 text-[#B8924A]" />
                              <span>-15°</span>
                            </button>
                            <button
                              onClick={() => handleRotateStep(selectedCanvasElement.id, 15)}
                              className="py-1 px-2 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-mono flex items-center justify-center gap-1"
                              title="Rotate clockwise 15°"
                            >
                              <RotateCw className="w-3 h-3 text-[#B8924A]" />
                              <span>+15°</span>
                            </button>
                            <button
                              onClick={() => handleUpdateElementProp(selectedCanvasElement.id, 'rotation', 0)}
                              className="py-1 px-2 rounded bg-white/5 hover:bg-white/15 text-white/70 text-[11px] font-mono"
                              title="Reset to 0°"
                            >
                              Reset 0°
                            </button>
                          </div>
                        </div>

                        {/* Type Specific: TEXT */}
                        {selectedCanvasElement.type === 'TEXT' && (
                          <div className="space-y-2 pt-2 border-t border-white/10">
                            <span className="text-[10px] uppercase font-bold text-white/60 block">Typography Settings</span>
                            <select
                              value={selectedCanvasElement.fontFamily || "'Playfair Display', serif"}
                              onChange={(e) => handleUpdateElementProp(selectedCanvasElement.id, 'fontFamily', e.target.value)}
                              className="w-full bg-[#091518] text-white text-xs rounded-lg px-2.5 py-1.5 border border-white/20 focus:outline-hidden"
                            >
                              <option value="'Playfair Display', serif">Playfair Display (Serif)</option>
                              <option value="'Plus Jakarta Sans', sans-serif">Jakarta Sans (Modern)</option>
                              <option value="'Great Vibes', cursive">Great Vibes (Script)</option>
                              <option value="'Space Mono', monospace">Space Mono (CAD)</option>
                              <option value="'Cinzel', serif">Cinzel (Roman)</option>
                            </select>

                            {/* Font size + Bold + Italic */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/10">
                                <button
                                  onClick={() => handleScaleStep(selectedCanvasElement.id, -3)}
                                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-xs text-white"
                                  title="Decrease font size"
                                >
                                  A-
                                </button>
                                <span className="text-xs font-mono px-2 text-white/80">{selectedCanvasElement.fontSize || 28}</span>
                                <button
                                  onClick={() => handleScaleStep(selectedCanvasElement.id, 3)}
                                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-xs text-white"
                                  title="Increase font size"
                                >
                                  A+
                                </button>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleUpdateElementProp(selectedCanvasElement.id, 'fontWeight', selectedCanvasElement.fontWeight === '700' ? '400' : '700')}
                                  className={`w-7 h-7 rounded text-xs font-bold flex items-center justify-center ${selectedCanvasElement.fontWeight === '700' ? 'bg-[#B8924A] text-white' : 'bg-white/10 text-white/70'}`}
                                  title="Toggle Bold"
                                >
                                  B
                                </button>
                                <button
                                  onClick={() => handleUpdateElementProp(selectedCanvasElement.id, 'isItalic', !selectedCanvasElement.isItalic)}
                                  className={`w-7 h-7 rounded text-xs italic font-serif flex items-center justify-center ${selectedCanvasElement.isItalic ? 'bg-[#B8924A] text-white' : 'bg-white/10 text-white/70'}`}
                                  title="Toggle Italic"
                                >
                                  I
                                </button>
                              </div>
                            </div>

                            {/* Text Color */}
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[11px] text-white/60">Color:</span>
                              <div className="flex items-center gap-1.5">
                                {['#FAF7F2', '#B8924A', '#FFFFFF', '#1B1B1F', '#D6CFC4', '#8FA89B'].map((c) => (
                                  <button
                                    key={c}
                                    onClick={() => handleUpdateElementProp(selectedCanvasElement.id, 'color', c)}
                                    className={`w-5 h-5 rounded-full border ${selectedCanvasElement.color === c ? 'border-white ring-2 ring-[#B8924A]' : 'border-black/30'}`}
                                    style={{ backgroundColor: c }}
                                  />
                                ))}
                                <input
                                  type="color"
                                  value={selectedCanvasElement.color || '#FAF7F2'}
                                  onChange={(e) => handleUpdateElementProp(selectedCanvasElement.id, 'color', e.target.value)}
                                  className="w-5 h-5 rounded border-0 cursor-pointer bg-transparent"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Type Specific: ARROW */}
                        {selectedCanvasElement.type === 'ARROW' && (
                          <div className="space-y-2 pt-2 border-t border-white/10">
                            <span className="text-[10px] uppercase font-bold text-white/60 block">Arrow Direction</span>
                            <div className="grid grid-cols-5 gap-1">
                              {(['RIGHT', 'LEFT', 'UP', 'DOWN', 'CURVED_RIGHT'] as const).map((dir) => (
                                <button
                                  key={dir}
                                  onClick={() => handleUpdateElementProp(selectedCanvasElement.id, 'arrowDirection', dir)}
                                  className={`py-1 rounded text-xs font-mono ${selectedCanvasElement.arrowDirection === dir ? 'bg-[#B8924A] text-white font-bold' : 'bg-white/10 text-white/70'}`}
                                >
                                  {dir === 'RIGHT' ? '→' : dir === 'LEFT' ? '←' : dir === 'UP' ? '↑' : dir === 'DOWN' ? '↓' : '↷'}
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[11px] text-white/60">Stroke Color:</span>
                              <div className="flex items-center gap-1.5">
                                {['#B8924A', '#FAF7F2', '#10B981', '#1F4E5A', '#E11D48'].map((c) => (
                                  <button
                                    key={c}
                                    onClick={() => handleUpdateElementProp(selectedCanvasElement.id, 'color', c)}
                                    className={`w-5 h-5 rounded-full border ${selectedCanvasElement.color === c ? 'border-white ring-2 ring-[#B8924A]' : 'border-black/30'}`}
                                    style={{ backgroundColor: c }}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Type Specific: SWATCH */}
                        {selectedCanvasElement.type === 'SWATCH' && (
                          <div className="space-y-2 pt-2 border-t border-white/10">
                            <span className="text-[10px] uppercase font-bold text-white/60 block">Chip Shape</span>
                            <div className="grid grid-cols-3 gap-1">
                              {(['CIRCLE', 'RECT', 'LINE'] as const).map((sh) => (
                                <button
                                  key={sh}
                                  onClick={() => handleUpdateElementProp(selectedCanvasElement.id, 'shapeType', sh)}
                                  className={`py-1 rounded text-xs ${selectedCanvasElement.shapeType === sh ? 'bg-[#B8924A] text-white font-bold' : 'bg-white/10 text-white/70'}`}
                                >
                                  {sh}
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[11px] text-white/60">Custom Hex:</span>
                              <input
                                type="color"
                                value={selectedCanvasElement.colorHex || '#B8924A'}
                                onChange={(e) => handleUpdateElementProp(selectedCanvasElement.id, 'colorHex', e.target.value)}
                                className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                              />
                            </div>
                          </div>
                        )}

                        {/* Layering & Actions */}
                        <div className="space-y-1.5 pt-2 border-t border-white/10">
                          <span className="text-[10px] uppercase font-bold text-white/60 block">Layer Order</span>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              onClick={() => handleLayerStep(selectedCanvasElement.id, 'UP')}
                              className="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium flex items-center justify-center gap-1"
                            >
                              <span>Bring Forward</span>
                            </button>
                            <button
                              onClick={() => handleLayerStep(selectedCanvasElement.id, 'DOWN')}
                              className="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium flex items-center justify-center gap-1"
                            >
                              <span>Send Backward</span>
                            </button>
                          </div>
                          <button
                            onClick={() => handleDuplicateElement(selectedCanvasElement.id)}
                            className="w-full py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 border border-white/10 mt-1"
                          >
                            <CopyPlus className="w-3.5 h-3.5 text-[#B8924A]" />
                            <span>Clone / Duplicate</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Empty Inspector Guide with Room Elements list */
                      <div className="space-y-3 flex-1">
                        <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-center space-y-1.5">
                          <MousePointer className="w-5 h-5 text-[#B8924A] mx-auto opacity-70" />
                          <p className="text-xs text-white/80 font-medium">No Element Selected</p>
                          <p className="text-[11px] text-white/50">
                            Click any image, text, arrow, or swatch on the artboard to scale, rotate, customize, or re-order.
                          </p>
                        </div>

                        {/* Quick Canvas Items List */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 block">
                            Page {activePageIndex + 1} Elements ({activePageCanvasElements.length})
                          </span>
                          <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                            {activePageCanvasElements.map((el) => (
                              <button
                                key={el.id}
                                onClick={() => setSelectedElementId(el.id)}
                                className="w-full p-2 rounded-lg bg-white/5 hover:bg-[#1F4E5A] border border-white/5 hover:border-[#B8924A]/40 text-left text-xs transition-all flex items-center justify-between group"
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#B8924A]" />
                                  <span className="truncate text-white/80 group-hover:text-white">
                                    {el.title || el.text || el.colorName || el.type}
                                  </span>
                                </div>
                                <span className="text-[9px] font-mono text-white/40 group-hover:text-[#B8924A]">
                                  {el.type}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            </div>
          )}

          {/* ===================================================================== */}
          {/* VIEW 3: AUTOMATED BOQ ENGINE (LIVE CALCULATING BILL OF QUANTITIES)      */}
          {/* ===================================================================== */}
          {viewMode === 'BOQ' && (
            <div className="flex-1 flex flex-col overflow-y-auto p-6 space-y-6">
              {/* BOQ Top Controls & Filter */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0E2024] p-4 rounded-2xl border border-[#1F4E5A] shrink-0">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                      LIVE AUTOMATED BOQ
                    </span>
                    <span className="text-xs text-white/70">
                      Auto-synced from Moodboard specifications
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-white mt-1">
                    Bill of Quantities &amp; Project Estimate
                  </h2>
                </div>

                {/* Room Filter Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setBoqRoomFilter('ALL')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${boqRoomFilter === 'ALL'
                      ? 'bg-[#B8924A] text-white shadow-xs'
                      : 'bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                  >
                    Master BOQ (All Rooms)
                  </button>
                  {studioState.rooms.map((rm) => (
                    <button
                      key={rm.id}
                      onClick={() => setBoqRoomFilter(rm.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${boqRoomFilter === rm.id
                        ? 'bg-[#1F4E5A] text-white font-bold'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                    >
                      {rm.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* BOQ Data Table with Dedicated Scroll Container */}
              <div className="bg-[#0E2024] rounded-2xl border border-[#1F4E5A] overflow-hidden shadow-xl flex flex-col">
                <div className="overflow-x-auto overflow-y-auto max-h-[58vh]">
                  <table className="w-full text-left text-xs text-white/90 border-collapse">
                    <thead className="bg-[#091518] text-white/60 uppercase font-mono text-[10px] border-b border-[#1F4E5A] sticky top-0 z-20">
                      <tr>
                        <th className="py-3 px-4 bg-[#091518]">Item Code &amp; Preview</th>
                        <th className="py-3 px-4 bg-[#091518]">Category / Room</th>
                        <th className="py-3 px-4 bg-[#091518]">Material Specification</th>
                        <th className="py-3 px-4 bg-[#091518]">Service &amp; Labour</th>
                        <th className="py-3 px-4 text-center bg-[#091518]">Qty</th>
                        <th className="py-3 px-4 text-right bg-[#091518]">Mat. Rate</th>
                        <th className="py-3 px-4 text-right bg-[#091518]">Lab. Rate</th>
                        <th className="py-3 px-4 text-right bg-[#091518]">Total (₹)</th>
                        <th className="py-3 px-3 text-center bg-[#091518]">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {boqFilteredItems.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 text-center text-white/50">
                            No items added for this room filter yet. Add materials from the Factory Gallery!
                          </td>
                        </tr>
                      ) : (
                        boqFilteredItems.map((item, index) => {
                          const roomObj = studioState.rooms.find((r) => r.id === item.roomId);
                          const lineTotal = (item.materialRate + item.labourRate) * item.quantity;
                          return (
                            <tr key={item.id} className="hover:bg-white/5 transition-colors">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/40 shrink-0 border border-white/10">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div>
                                    <span className="font-mono text-[10px] text-[#B8924A] block">
                                      ITM-0{index + 1}
                                    </span>
                                    <span className="font-bold text-white max-w-xs line-clamp-1">
                                      {item.name}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3 px-4">
                                <span className="font-semibold text-white block">{item.mainCategory}</span>
                                <span className="text-[10px] text-white/50">{roomObj?.name || 'Room'}</span>
                              </td>

                              <td className="py-3 px-4 max-w-xs">
                                <span className="text-[11px] text-white/80 line-clamp-2">{item.productComponent}</span>
                              </td>

                              <td className="py-3 px-4 max-w-xs">
                                <span className="text-[11px] text-white/70 line-clamp-2">{item.serviceComponent}</span>
                              </td>

                              <td className="py-3 px-4 text-center font-mono">
                                <span className="font-bold text-white">{item.quantity}</span>{' '}
                                <span className="text-[10px] text-white/50">{item.unit}</span>
                              </td>

                              <td className="py-3 px-4 text-right font-mono text-white/80">
                                ₹{item.materialRate.toLocaleString('en-IN')}
                              </td>

                              <td className="py-3 px-4 text-right font-mono text-white/80">
                                ₹{item.labourRate.toLocaleString('en-IN')}
                              </td>

                              <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                                ₹{lineTotal.toLocaleString('en-IN')}
                              </td>

                              <td className="py-3 px-3 text-center">
                                <button
                                  onClick={() => handleRemoveMoodboardItem(item.id)}
                                  className="p-1 text-white/40 hover:text-red-400 transition-colors"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Financial Summary Breakdown */}
                <div className="bg-[#091518] p-5 border-t border-[#1F4E5A] flex flex-col md:flex-row items-center justify-between gap-6 shrink-0">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => showNotification('Downloaded Master BOQ in Excel format (.xlsx)')}
                      className="px-4 py-2 bg-[#1F4E5A] hover:bg-[#15363E] text-white text-xs font-bold rounded-xl flex items-center gap-2 border border-white/10"
                    >
                      <Download className="w-3.5 h-3.5 text-[#B8924A]" />
                      <span>Export to Excel (.xlsx)</span>
                    </button>

                    <button
                      onClick={() => {
                        setPdfRoomSelection(boqRoomFilter === 'ALL' ? 'ALL_ROOMS' : 'ACTIVE_ROOM');
                        setIsPdfPreviewOpen(true);
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:opacity-95 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-xs"
                      title="Export styled turnkey client presentation PDF"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Print / Save Luxury PDF</span>
                    </button>
                  </div>

                  <div className="w-full md:w-80 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-white/70">
                      <span>Material Supply Cost:</span>
                      <span className="font-mono">₹{totalMaterialCost.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex items-center justify-between text-white/70">
                      <span>Labour &amp; Execution Cost:</span>
                      <span className="font-mono">₹{totalLabourCost.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex items-center justify-between text-white/70">
                      <span>Design &amp; PM Supervision (10%):</span>
                      <span className="font-mono">₹{managementFee.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex items-center justify-between text-white/70">
                      <span>GST (18%):</span>
                      <span className="font-mono">₹{gstTax.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-sm font-bold text-white">
                      <span className="text-[#B8924A]">Turnkey Project Total:</span>
                      <span className="font-mono text-emerald-400">₹{grandTurnkeyTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>

        {/* ======================================================================= */}
        {/* SLIDE-OVER DRAWER 1: FACTORY & DESIGN GALLERY (OPEN vs PREMIUM)         */}
        {/* ======================================================================= */}
        {isGalleryOpen && (
          <aside className="w-96 bg-[#0E2024] border-l border-[#1F4E5A] flex flex-col shrink-0 z-40 shadow-2xl animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-4 bg-[#091518] border-b border-[#1F4E5A] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Product &amp; Services Module
                </span>
                <h3 className="font-serif text-base font-bold text-white">
                  Factory &amp; Design Gallery
                </h3>
              </div>
              <button
                onClick={() => setIsGalleryOpen(false)}
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Gallery Tier Switcher: OPEN vs PREMIUM */}
            <div className="p-3 border-b border-[#1F4E5A] bg-[#0E2024] space-y-2.5">
              <div className="flex items-center gap-1 bg-[#091518] p-1 rounded-xl border border-white/10">
                <button
                  onClick={() => setGalleryTier('ALL')}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${galleryTier === 'ALL' ? 'bg-[#1F4E5A] text-white' : 'text-white/60 hover:text-white'
                    }`}
                >
                  All Tiers
                </button>
                <button
                  onClick={() => setGalleryTier('OPEN')}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${galleryTier === 'OPEN' ? 'bg-[#1F4E5A] text-white' : 'text-white/60 hover:text-white'
                    }`}
                >
                  Open Gallery
                </button>
                <button
                  onClick={() => setGalleryTier('PREMIUM')}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${galleryTier === 'PREMIUM'
                    ? 'bg-gradient-to-r from-[#B8924A] to-[#8E6E32] text-white'
                    : 'text-amber-300 hover:text-white'
                    }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Premium</span>
                </button>
              </div>

              {/* Search & Category Filter */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search marble, acrylic, veneer, sofa..."
                  value={gallerySearch}
                  onChange={(e) => setGallerySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#091518] border border-white/15 text-xs text-white focus:outline-hidden"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                {['ALL', 'Woodwork & Millwork', 'Flooring & Surfaces', 'False Ceiling & Lighting', 'Loose Furniture', 'Wall Finishes'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryCategory(cat)}
                    className={`px-2 py-0.5 rounded-md whitespace-nowrap text-[10px] transition-all ${galleryCategory === cat
                      ? 'bg-[#B8924A] text-white font-bold'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                      }`}
                  >
                    {cat === 'ALL' ? 'All Categories' : cat.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Gallery Items List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {filteredGalleryItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#091518] rounded-xl border border-white/10 overflow-hidden shadow-sm hover:border-[#B8924A]/60 transition-all flex flex-col justify-between"
                >
                  <div className="h-32 relative overflow-hidden bg-black/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    <span className={`absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${item.tier === 'PREMIUM'
                      ? 'bg-[#B8924A] text-white'
                      : 'bg-black/70 text-white/90 border border-white/20'
                      }`}>
                      {item.tier === 'PREMIUM' ? '👑 Premium Luxury' : 'Open Standard'}
                    </span>
                    <span className="absolute bottom-2 right-2 bg-black/80 font-mono text-[10px] text-emerald-400 px-2 py-0.5 rounded">
                      ₹{item.materialRate + item.labourRate}/{item.unit}
                    </span>
                  </div>

                  <div className="p-3 space-y-2">
                    <h4 className="font-serif text-xs font-bold text-white line-clamp-1">{item.name}</h4>
                    <p className="text-[10px] text-white/70 line-clamp-2">{item.productComponent}</p>
                    <div className="text-[9px] text-[#B8924A] bg-[#B8924A]/10 p-1.5 rounded border border-[#B8924A]/20 line-clamp-1">
                      🛠️ {item.serviceComponent}
                    </div>
                  </div>

                  <div className="p-2.5 bg-black/20 border-t border-white/5">
                    <button
                      onClick={() => handleAddGalleryItemToMoodboard(item)}
                      className="w-full py-1.5 bg-[#1F4E5A] hover:bg-[#15363E] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#B8924A]" />
                      <span>Add to {activeRoom.name}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* ======================================================================= */}
        {/* SLIDE-OVER DRAWER 2: AUTHENTIC WHATSAPP-STYLE DUAL COLLABORATION CHAT   */}
        {/* ======================================================================= */}
        {isChatOpen && (
          <aside className="w-[400px] sm:w-[420px] bg-[#0B141A] border-l border-[#222D34] flex flex-col shrink-0 z-40 shadow-2xl animate-in slide-in-from-right duration-200 text-[#E9EDEF] font-sans">
            {/* 1. WHATSAPP TOP CHANNELS SWITCHER (CLIENT vs INTERNAL) */}
            <div className="bg-[#202C33] border-b border-[#2A3942] px-3 pt-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1 w-full">
                <button
                  onClick={() => {
                    setChatChannel('CLIENT');
                    setIsChatAttachOpen(false);
                  }}
                  className={`flex-1 pb-2.5 text-xs font-bold transition-all relative flex items-center justify-center gap-1.5 cursor-pointer ${
                    chatChannel === 'CLIENT'
                      ? 'text-[#00A884] border-b-2 border-[#00A884]'
                      : 'text-[#8696A0] hover:text-[#E9EDEF]'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Client Chat</span>
                  <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
                </button>

                <button
                  onClick={() => {
                    setChatChannel('INTERNAL');
                    setIsChatAttachOpen(false);
                  }}
                  className={`flex-1 pb-2.5 text-xs font-bold transition-all relative flex items-center justify-center gap-1.5 cursor-pointer ${
                    chatChannel === 'INTERNAL'
                      ? 'text-[#00A884] border-b-2 border-[#00A884]'
                      : 'text-[#8696A0] hover:text-[#E9EDEF]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Internal Team (4)</span>
                </button>
              </div>

              <button
                onClick={() => setIsChatOpen(false)}
                className="p-1 mb-2 rounded-lg text-[#8696A0] hover:text-white hover:bg-white/10 transition-colors ml-2"
                title="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. WHATSAPP CONTACT HEADER BAR */}
            <div className="bg-[#202C33] px-3.5 py-2.5 flex items-center justify-between border-b border-[#222D34] select-none">
              <div className="flex items-center gap-3">
                {/* Contact Avatar */}
                <div className="relative">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-sm ${
                      chatChannel === 'CLIENT'
                        ? 'bg-gradient-to-br from-[#128C7E] to-[#075E54]'
                        : 'bg-gradient-to-br from-[#1F4E5A] to-[#0A181B] border border-[#00A884]/40'
                    }`}
                  >
                    {chatChannel === 'CLIENT' ? 'VM' : 'SV'}
                  </div>
                  {/* WhatsApp Active Dot */}
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#25D366] border-2 border-[#202C33]" />
                </div>

                {/* Contact Title & Presence */}
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm text-[#E9EDEF] leading-tight">
                      {chatChannel === 'CLIENT'
                        ? (studioState.project.clientName || 'Vikram & Ananya Malhotra')
                        : 'Studio Varma • Core Team'}
                    </span>
                    {chatChannel === 'CLIENT' && (
                      <span className="text-[10px] text-emerald-400 font-bold bg-[#005C4B]/60 px-1 rounded">
                        Homeowner
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#25D366] font-medium leading-none mt-0.5">
                    {chatChannel === 'CLIENT' ? 'online' : 'Rohan, Amit (Factory), Neha (3D)'}
                  </div>
                </div>
              </div>

              {/* WhatsApp Action Buttons (Video, Call, Search, More) */}
              <div className="flex items-center gap-2.5 text-[#AEBAC1]">
                <button
                  onClick={() => showNotification('Simulating WhatsApp video call connection...')}
                  className="p-1.5 hover:bg-white/10 rounded-full hover:text-white transition-all"
                  title="Video call"
                >
                  <Video className="w-4 h-4" />
                </button>

                <button
                  onClick={() => showNotification('Calling client representative via WhatsApp audio...')}
                  className="p-1.5 hover:bg-white/10 rounded-full hover:text-white transition-all"
                  title="Voice call"
                >
                  <Phone className="w-4 h-4" />
                </button>

                <button
                  onClick={() => showNotification('Search chat history')}
                  className="p-1.5 hover:bg-white/10 rounded-full hover:text-white transition-all"
                  title="Search messages"
                >
                  <Search className="w-4 h-4" />
                </button>

                <button
                  className="p-1.5 hover:bg-white/10 rounded-full hover:text-white transition-all"
                  title="More options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3. WHATSAPP CHAT WALLPAPER & MESSAGES FEED */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-3"
              style={{
                backgroundColor: '#0B141A',
                backgroundImage:
                  'radial-gradient(rgba(255, 255, 255, 0.05) 1.2px, transparent 1.2px)',
                backgroundSize: '18px 18px',
              }}
            >
              {/* WhatsApp End-to-End Encryption Banner */}
              <div className="flex justify-center my-1">
                <div className="bg-[#182229] text-[#FFE87F] text-[11px] px-3.5 py-1.5 rounded-lg border border-[#222D34] shadow-xs text-center max-w-[90%] leading-relaxed flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-[#FFE87F] shrink-0" />
                  <span>
                    Messages and calls are end-to-end encrypted. No one outside of this chat can read them.
                  </span>
                </div>
              </div>

              {/* WhatsApp Date Divider Pill */}
              <div className="flex justify-center my-2">
                <span className="bg-[#182229] text-[#8696A0] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg border border-[#222D34] shadow-xs">
                  TODAY
                </span>
              </div>

              {/* Messages List */}
              {chatMessages
                .filter((msg) => msg.channel === chatChannel)
                .map((msg) => {
                  const isMe = msg.isCurrentUser;

                  // Distinct WhatsApp member colors for group chat
                  let senderColor = '#53BDEB'; // default blue
                  if (msg.senderName.includes('Amit')) senderColor = '#FF8533'; // orange
                  if (msg.senderName.includes('Neha')) senderColor = '#25D366'; // green
                  if (msg.senderName.includes('Vikram')) senderColor = '#53BDEB'; // cyan
                  if (msg.senderName.includes('Ananya')) senderColor = '#E542A3'; // magenta

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} my-1 animate-in fade-in duration-150`}
                    >
                      {/* WhatsApp Message Bubble */}
                      <div
                        className={`p-2.5 max-w-[85%] text-[13px] leading-relaxed shadow-sm relative ${
                          isMe
                            ? 'bg-[#005C4B] text-[#E9EDEF] rounded-lg rounded-tr-none border-t border-[#006e5a]'
                            : 'bg-[#202C33] text-[#E9EDEF] rounded-lg rounded-tl-none border-t border-[#2a3a44]'
                        }`}
                      >
                        {/* Sender header (only on incoming in group chats) */}
                        {!isMe && (
                          <div className="flex items-center gap-1.5 mb-1 text-[11px]">
                            <span className="font-bold" style={{ color: senderColor }}>
                              {msg.senderName}
                            </span>
                            <span className="text-[10px] text-[#8696A0]">({msg.senderRole})</span>
                          </div>
                        )}

                        {/* Message Text */}
                        <div className="whitespace-pre-wrap break-words">{msg.text}</div>

                        {/* Timestamp & Double Ticks on bottom right */}
                        <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#8696A0] select-none">
                          <span>{msg.timestamp}</span>
                          {isMe && (
                            <span title="Read by client">
                              <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* 4. WHATSAPP ATTACHMENT TRAY (WHEN CLIP IS CLICKED) */}
            {isChatAttachOpen && (
              <div className="bg-[#202C33] border-t border-[#2A3942] p-3 animate-in slide-in-from-bottom-2">
                <div className="grid grid-cols-4 gap-2 text-center text-[10px] text-[#8696A0]">
                  <button
                    onClick={() => {
                      setChatInputText((prev) => prev + ' 📄 [Attaching Action TESA Specification Sheet]');
                      setIsChatAttachOpen(false);
                    }}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#7F66FF] text-white flex items-center justify-center shadow-md">
                      <FileText className="w-5 h-5" />
                    </div>
                    <span>Document</span>
                  </button>

                  <button
                    onClick={() => {
                      setChatInputText((prev) => prev + ' 🖼️ [Shared Living Room Statuario Moodboard Render]');
                      setIsChatAttachOpen(false);
                    }}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#C861FB] text-white flex items-center justify-center shadow-md">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <span>Gallery</span>
                  </button>

                  <button
                    onClick={() => {
                      setChatInputText((prev) => prev + ' 📷 [Live Site Joinery Installation Snapshot]');
                      setIsChatAttachOpen(false);
                    }}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#FF2E74] text-white flex items-center justify-center shadow-md">
                      <Camera className="w-5 h-5" />
                    </div>
                    <span>Camera</span>
                  </button>

                  <button
                    onClick={() => {
                      setChatInputText((prev) => prev + ' 🎨 [Attached Imperial Brass & Oak Swatch Palette]');
                      setIsChatAttachOpen(false);
                    }}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#00A884] text-white flex items-center justify-center shadow-md">
                      <Palette className="w-5 h-5" />
                    </div>
                    <span>Palette</span>
                  </button>
                </div>
              </div>
            )}

            {/* 5. WHATSAPP BOTTOM INPUT BAR */}
            <div className="p-2.5 bg-[#202C33] border-t border-[#222D34] flex items-center gap-2 select-none">
              {/* Smile Emoji Trigger */}
              <button
                onClick={() => {
                  setChatInputText((prev) => prev + ' 👍');
                }}
                className="p-1.5 text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                title="Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>

              {/* Attachment Paperclip Trigger */}
              <button
                onClick={() => setIsChatAttachOpen(!isChatAttachOpen)}
                className={`p-1.5 transition-colors ${
                  isChatAttachOpen ? 'text-[#00A884]' : 'text-[#8696A0] hover:text-[#E9EDEF]'
                }`}
                title="Attach document, render or swatch"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              {/* Message Text Input */}
              <input
                type="text"
                placeholder={
                  chatChannel === 'INTERNAL'
                    ? 'Message design team & factory engineers...'
                    : 'Message homeowner (Vikram & Ananya)...'
                }
                value={chatInputText}
                onChange={(e) => setChatInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
                className="flex-1 px-3 py-2 rounded-lg bg-[#2A3942] border-0 text-[13px] text-[#E9EDEF] placeholder-[#8696A0] focus:outline-hidden"
              />

              {/* WhatsApp Send Button or Mic */}
              {chatInputText.trim() ? (
                <button
                  onClick={handleSendChatMessage}
                  className="w-9 h-9 rounded-full bg-[#00A884] hover:bg-[#06cf9c] text-white flex items-center justify-center shadow-md transition-all shrink-0 cursor-pointer"
                  title="Send Message"
                >
                  <Send className="w-4 h-4 fill-white" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setChatInputText('🎤 [Voice note recorded: Living room cove lighting confirmed]');
                    showNotification('Recorded 12s voice note');
                  }}
                  className="p-1.5 text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                  title="Hold to record voice message"
                >
                  <Mic className="w-5 h-5" />
                </button>
              )}
            </div>
          </aside>
        )}

      </div>

      {/* ========================================================================= */}
      {/* 3. MODAL: CANVA "+ ADD IMAGE" (DEVICE UPLOAD, WEB URL, OR GALLERY PICKER)  */}
      {/* ========================================================================= */}
      {isAddImageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E2024] rounded-2xl border border-[#B8924A]/50 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#1F4E5A] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Canva Design Artboard
                </span>
                <h3 className="font-serif text-base font-bold text-white">
                  Add Pure Visual Image
                </h3>
              </div>
              <button
                onClick={() => setIsAddImageModalOpen(false)}
                className="p-1 rounded-lg text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Option 1: Select from Factory Gallery */}
            <button
              onClick={() => {
                setIsAddImageModalOpen(false);
                setIsGalleryOpen(true);
              }}
              className="w-full p-3.5 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white text-xs font-bold flex items-center justify-between shadow-md"
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span>Browse Factory Gallery (Auto-Linked BOQ)</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Hidden Device File Input */}
            <input
              type="file"
              ref={fileUploadInputRef}
              accept="image/*"
              onChange={handleDeviceImageUpload}
              className="hidden"
            />

            {/* Option 2: Upload from Device */}
            <div
              onClick={() => fileUploadInputRef.current?.click()}
              className="border-2 border-dashed border-[#1F4E5A] hover:border-[#B8924A] bg-[#091518] p-5 rounded-xl text-center cursor-pointer transition-colors space-y-1"
            >
              <Upload className="w-6 h-6 text-[#B8924A] mx-auto" />
              <span className="text-xs font-bold text-white block">Upload Image from Device</span>
              <span className="text-[10px] text-white/60 block">Supports JPG, PNG, WEBP architectural photos</span>
            </div>

            <div className="text-center text-[10px] uppercase tracking-wider text-white/40 font-mono">
              — OR ENTER WEB IMAGE URL —
            </div>

            {/* Option 3: Image URL Input */}
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/80 font-semibold block mb-1">
                  Image Title / Caption
                </label>
                <input
                  type="text"
                  placeholder="e.g. Modern Minimalist Armchair"
                  value={customImageTitle}
                  onChange={(e) => setCustomImageTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#091518] border border-white/15 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 font-semibold block mb-1">
                  Image Web URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#091518] border border-white/15 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setIsAddImageModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-white hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleAddCustomImageElement(customImageUrl, customImageTitle)}
                  disabled={!customImageUrl.trim()}
                  className="px-5 py-2 rounded-xl bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold disabled:opacity-50"
                >
                  Place Pure Image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. MODAL: CANVA "+ ADD TEXT" (PURE BORDERLESS TYPOGRAPHY)                 */}
      {/* ========================================================================= */}
      {isAddTextModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E2024] rounded-2xl border border-[#B8924A]/50 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#1F4E5A] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Canva Design Artboard
                </span>
                <h3 className="font-serif text-base font-bold text-white">
                  Add Pure Typography Text
                </h3>
              </div>
              <button
                onClick={() => setIsAddTextModalOpen(false)}
                className="p-1 rounded-lg text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/80 font-semibold block mb-1">
                  Text / Concept Callout *
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Sculptural Bouclé Seating &amp; Statuario Vein Finish"
                  value={customTextHeading}
                  onChange={(e) => setCustomTextHeading(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#091518] border border-white/15 text-xs text-white focus:outline-hidden"
                />
              </div>

              {/* Font Family & Size Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-white/70 block mb-1">Font Family</label>
                  <select
                    value={customTextFontFamily}
                    onChange={(e) => setCustomTextFontFamily(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#091518] border border-white/15 text-xs text-white focus:outline-hidden"
                  >
                    <option value="'Playfair Display', serif">Playfair Display (Serif)</option>
                    <option value="'Plus Jakarta Sans', sans-serif">Jakarta Sans (Modern)</option>
                    <option value="'Great Vibes', cursive">Great Vibes (Script)</option>
                    <option value="'Space Mono', monospace">Space Mono (CAD)</option>
                    <option value="'Cinzel', serif">Cinzel (Roman)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-white/70 block mb-1">
                    Font Size ({customTextFontSize}px)
                  </label>
                  <input
                    type="range"
                    min={14}
                    max={64}
                    value={customTextFontSize}
                    onChange={(e) => setCustomTextFontSize(Number(e.target.value))}
                    className="w-full accent-[#B8924A] cursor-pointer mt-1"
                  />
                </div>
              </div>

              {/* Color Presets & Styling */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <label className="text-[11px] text-white/70 block mb-1">Color Palette</label>
                  <div className="flex items-center gap-1.5">
                    {['#FAF7F2', '#B8924A', '#FFFFFF', '#1B1B1F', '#D6CFC4', '#8FA89B'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setCustomTextColor(c)}
                        className={`w-5 h-5 rounded-full border ${customTextColor === c ? 'border-white ring-2 ring-[#B8924A]' : 'border-black/30'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <input
                      type="color"
                      value={customTextColor}
                      onChange={(e) => setCustomTextColor(e.target.value)}
                      className="w-5 h-5 rounded border-0 cursor-pointer bg-transparent"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3">
                  <button
                    onClick={() => setCustomTextIsBold(!customTextIsBold)}
                    className={`w-7 h-7 rounded text-xs font-bold ${customTextIsBold ? 'bg-[#B8924A] text-white' : 'bg-white/10 text-white/70'}`}
                  >
                    B
                  </button>
                  <button
                    onClick={() => setCustomTextIsItalic(!customTextIsItalic)}
                    className={`w-7 h-7 rounded text-xs italic font-serif ${customTextIsItalic ? 'bg-[#B8924A] text-white' : 'bg-white/10 text-white/70'}`}
                  >
                    I
                  </button>
                </div>
              </div>

              {/* Live Preview */}
              <div className="p-3 bg-black/40 rounded-xl border border-white/10">
                <span className="text-[9px] uppercase font-mono text-white/40 block mb-1">Preview:</span>
                <div
                  style={{
                    fontFamily: customTextFontFamily,
                    fontSize: `${Math.min(customTextFontSize, 24)}px`,
                    color: customTextColor,
                    fontWeight: customTextIsBold ? '700' : '400',
                    fontStyle: customTextIsItalic ? 'italic' : 'normal',
                  }}
                  className="truncate"
                >
                  {customTextHeading.trim() || 'Concept Typography Preview'}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setIsAddTextModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-white hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCustomTextElement}
                  disabled={!customTextHeading.trim()}
                  className="px-5 py-2 rounded-xl bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold disabled:opacity-50"
                >
                  Add Borderless Text
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MODAL: CANVA "+ ADD ARROW" (ARCHITECTURAL POINTER)                     */}
      {/* ========================================================================= */}
      {isAddArrowModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E2024] rounded-2xl border border-[#B8924A]/50 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#1F4E5A] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Canva Design Artboard
                </span>
                <h3 className="font-serif text-base font-bold text-white">
                  Add Pointer Arrow
                </h3>
              </div>
              <button
                onClick={() => setIsAddArrowModalOpen(false)}
                className="p-1 rounded-lg text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/80 font-semibold block mb-1">
                  Arrow Direction
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { id: 'RIGHT', label: 'Right →' },
                    { id: 'LEFT', label: 'Left ←' },
                    { id: 'UP', label: 'Up ↑' },
                    { id: 'DOWN', label: 'Down ↓' },
                    { id: 'CURVED_RIGHT', label: 'Curved ↷' },
                  ].map((dir) => (
                    <button
                      key={dir.id}
                      onClick={() => setSelectedArrowDirection(dir.id as any)}
                      className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${selectedArrowDirection === dir.id
                        ? 'border-[#B8924A] bg-[#1F4E5A] text-white'
                        : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                        }`}
                    >
                      {dir.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-white/80 font-semibold block mb-1">
                  Arrow Color
                </label>
                <div className="flex items-center gap-2">
                  {['#B8924A', '#FAF7F2', '#10B981', '#1F4E5A', '#E11D48', '#3A2E26'].map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedArrowColor(c)}
                      className={`w-6 h-6 rounded-full border ${selectedArrowColor === c ? 'border-white ring-2 ring-[#B8924A]' : 'border-black/30'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  onClick={() => setIsAddArrowModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-white hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleAddArrowElement(selectedArrowDirection, selectedArrowColor)}
                  className="px-5 py-2 rounded-xl bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold"
                >
                  Place Arrow
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. MODAL: CANVA "+ ADD PALETTE SWATCH / SHAPE"                            */}
      {/* ========================================================================= */}
      {isAddSwatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E2024] rounded-2xl border border-[#B8924A]/50 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#1F4E5A] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Canva Design Artboard
                </span>
                <h3 className="font-serif text-base font-bold text-white">
                  Add Color Swatch / Shape
                </h3>
              </div>
              <button
                onClick={() => setIsAddSwatchModalOpen(false)}
                className="p-1 rounded-lg text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Shape Selector */}
            <div className="space-y-2">
              <label className="text-xs text-white/80 font-semibold block">Shape Style</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'CIRCLE', label: 'Circle Disc' },
                  { id: 'RECT', label: 'Rounded Pill' },
                  { id: 'LINE', label: 'Accent Line' },
                ].map((sh) => (
                  <button
                    key={sh.id}
                    onClick={() => setSelectedSwatchShape(sh.id as any)}
                    className={`p-2 rounded-xl border text-center text-xs font-bold transition-all ${selectedSwatchShape === sh.id
                      ? 'border-[#B8924A] bg-[#1F4E5A] text-white'
                      : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                  >
                    {sh.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Presets */}
            <div className="space-y-2">
              <span className="text-[10px] text-white/60 uppercase font-semibold block">
                Luxury Architectural Presets
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { hex: '#B8924A', name: 'Imperial Warm Brass' },
                  { hex: '#1F4E5A', name: 'Deep Forest Teal' },
                  { hex: '#F6F5F2', name: 'Statuario Marble White' },
                  { hex: '#3A2E26', name: 'Smoked French Oak' },
                  { hex: '#D6CFC4', name: 'Japandi Mineral Greige' },
                  { hex: '#121212', name: 'Ultra-Matte Black' },
                ].map((s) => (
                  <button
                    key={s.hex}
                    onClick={() => {
                      setSelectedSwatchHex(s.hex);
                      setSelectedSwatchName(s.name);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${selectedSwatchHex === s.hex
                      ? 'border-[#B8924A] ring-2 ring-[#B8924A]/40 bg-white/10'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                  >
                    <div className="w-full h-8 rounded-lg mb-1.5 border border-black/20" style={{ backgroundColor: s.hex }} />
                    <span className="text-[10px] font-bold text-white block truncate">{s.name}</span>
                    <span className="text-[9px] font-mono text-white/50">{s.hex}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Hex & Name */}
            <div className="space-y-2 pt-1">
              <label className="text-xs text-white/80 font-semibold block">Custom Color Label</label>
              <input
                type="text"
                value={selectedSwatchName}
                onChange={(e) => setSelectedSwatchName(e.target.value)}
                placeholder="e.g. Brushed Brass"
                className="w-full px-3 py-2 rounded-xl bg-[#091518] border border-white/15 text-xs text-white focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={selectedSwatchHex}
                  onChange={(e) => setSelectedSwatchHex(e.target.value)}
                  className="w-8 h-8 rounded border-0 cursor-pointer bg-transparent"
                />
                <span className="font-mono text-xs text-white">{selectedSwatchHex}</span>
              </div>

              <button
                onClick={() => handleAddColorSwatch(selectedSwatchHex, selectedSwatchName, selectedSwatchShape)}
                className="px-5 py-2 rounded-xl bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold"
              >
                Place Swatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. MODAL: ROOM-WISE & MASTER LUXURY PDF PRESENTATION DOSSIER EXPORT       */}
      {/* ========================================================================= */}
      {isPdfPreviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-[#0E2024] rounded-2xl border border-[#B8924A]/70 max-w-5xl w-full h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 my-auto">
            {/* Modal Top Control Bar */}
            <div className="p-4 border-b border-[#1F4E5A] bg-[#091518] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#B8924A] text-white font-serif font-bold flex items-center justify-center">
                  P
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                    Bespoke Presentation Dossier
                  </span>
                  <h3 className="font-serif text-sm sm:text-base font-bold text-white">
                    Client Presentation PDF Generator
                  </h3>
                </div>
              </div>

              {/* PDF Theme Switcher (Dark Obsidian vs Warm Cream) */}
              <div className="flex items-center gap-2 bg-black/40 p-1 rounded-xl border border-white/10">
                <span className="text-[10px] uppercase font-bold text-white/50 px-2 hidden sm:inline">Theme:</span>
                <button
                  onClick={() => setPdfTheme('DARK_GOLD')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    pdfTheme === 'DARK_GOLD'
                      ? 'bg-[#1F4E5A] text-[#B8924A] border border-[#B8924A]/40 shadow-xs'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#091518] border border-[#B8924A]" />
                  <span>Royal Obsidian &amp; Gold</span>
                </button>

                <button
                  onClick={() => setPdfTheme('CREAM_BRONZE')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    pdfTheme === 'CREAM_BRONZE'
                      ? 'bg-[#FAF7F2] text-[#1B1B1F] border border-[#B8924A]/40 shadow-xs'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FAF7F2] border border-[#8E6E32]" />
                  <span>Architectural Warm Cream</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPdfPreviewOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/10 text-xs font-semibold text-white/80 hover:text-white hover:bg-white/15"
                >
                  Close
                </button>

                <button
                  onClick={() => window.print()}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-lg hover:scale-102 transition-transform"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save as PDF</span>
                </button>
              </div>
            </div>

            {/* Scope & Section Filter Strip */}
            <div className="px-4 py-2.5 border-b border-[#1F4E5A] bg-[#0E2024] flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
              {/* Scope Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-white/50">Scope:</span>
                <button
                  onClick={() => setPdfRoomSelection('ACTIVE_ROOM')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    pdfRoomSelection === 'ACTIVE_ROOM'
                      ? 'bg-[#1F4E5A] text-white border border-[#B8924A]/40'
                      : 'bg-white/5 text-white/60 hover:text-white'
                  }`}
                >
                  Active Room: {activeRoom.name}
                </button>
                <button
                  onClick={() => setPdfRoomSelection('ALL_ROOMS')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    pdfRoomSelection === 'ALL_ROOMS'
                      ? 'bg-[#1F4E5A] text-white border border-[#B8924A]/40'
                      : 'bg-white/5 text-white/60 hover:text-white'
                  }`}
                >
                  Entire Residence ({studioState.rooms.length} Rooms)
                </button>
              </div>

              {/* Section Toggles */}
              <div className="flex items-center gap-3 text-[11px] text-white/80 flex-wrap">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfIncludeBlueprint}
                    onChange={(e) => setPdfIncludeBlueprint(e.target.checked)}
                    className="accent-[#B8924A] rounded"
                  />
                  <span>CAD Blueprint</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfIncludeMoodboard}
                    onChange={(e) => setPdfIncludeMoodboard(e.target.checked)}
                    className="accent-[#B8924A] rounded"
                  />
                  <span>Moodboard Visuals</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfIncludeBOQ}
                    onChange={(e) => setPdfIncludeBOQ(e.target.checked)}
                    className="accent-[#B8924A] rounded"
                  />
                  <span>Itemized BOQ</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfIncludeSignoff}
                    onChange={(e) => setPdfIncludeSignoff(e.target.checked)}
                    className="accent-[#B8924A] rounded"
                  />
                  <span>Sign-Off Block</span>
                </label>
              </div>
            </div>

            {/* Scrollable Live Document Preview */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-black/50">
              <div className="max-w-[840px] mx-auto shadow-2xl rounded-2xl overflow-hidden border border-[#B8924A]/30">
                {renderLuxuryPdfDocument(true)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. MODAL: SHARE WITH CLIENT & PRESENTATION LINK GENERATOR                 */}
      {/* ========================================================================= */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E2024] rounded-2xl border border-[#B8924A]/50 max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#1F4E5A] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Client Collaboration
                </span>
                <h3 className="font-serif text-lg font-bold text-white">
                  Share Design Moodboard &amp; BOQ with Client
                </h3>
              </div>
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="p-1 rounded-lg text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Separate Client Presentation Links */}
            <div className="space-y-3">
              {/* 1. Moodboard Share Link */}
              <div className="p-3 bg-[#091518] rounded-xl border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <Palette className="w-3.5 h-3.5 text-[#B8924A]" />
                    <span>1. Client Moodboard Presentation Link</span>
                  </div>
                  <span className="text-[10px] text-[#B8924A] font-semibold">Visual Finishes &amp; Feedback</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value="http://localhost:3000/studio/review?view=moodboard"
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#0E2024] border border-white/15 text-xs text-amber-300 font-mono focus:outline-hidden"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText('http://localhost:3000/studio/review?view=moodboard');
                      showNotification('Copied Client Moodboard Link!');
                    }}
                    className="px-2.5 py-1.5 bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold rounded-lg flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>
                  <Link
                    href="/studio/review?view=moodboard"
                    onClick={() => setIsShareModalOpen(false)}
                    className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5 text-amber-300" />
                    <span>View</span>
                  </Link>
                </div>
              </div>

              {/* 2. Turnkey BOQ Share Link */}
              <div className="p-3 bg-[#091518] rounded-xl border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                    <span>2. Client Turnkey BOQ Link</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold">Item Approvals &amp; Sign-off</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value="http://localhost:3000/studio/review?view=boq"
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#0E2024] border border-white/15 text-xs text-emerald-400 font-mono focus:outline-hidden"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText('http://localhost:3000/studio/review?view=boq');
                      showNotification('Copied Client Turnkey BOQ Link!');
                    }}
                    className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>
                  <Link
                    href="/studio/review?view=boq"
                    onClick={() => setIsShareModalOpen(false)}
                    className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-300" />
                    <span>View</span>
                  </Link>
                </div>
              </div>

              {/* Team-Only Version Privacy Notice */}
              <div className="p-2 rounded-lg bg-[#1F4E5A]/20 border border-[#B8924A]/30 text-[11px] text-white/70 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#B8924A] shrink-0" />
                <span>Version history and comparison audit trails are restricted to the studio team and hidden from clients.</span>
              </div>
            </div>

            {/* Client Privacy & Display Toggles */}
            <div className="space-y-2 bg-[#091518] p-4 rounded-xl border border-white/10 text-xs">
              <span className="text-[10px] uppercase font-bold text-white/60 block mb-2">
                Client Permissions &amp; Financial Visibility
              </span>

              <label className="flex items-center justify-between cursor-pointer py-1">
                <span>Display Detailed Line Item BOQ to Client</span>
                <input
                  type="checkbox"
                  checked={shareConfig.showDetailedBOQ}
                  onChange={(e) => setShareConfig({ ...shareConfig, showDetailedBOQ: e.target.checked })}
                  className="w-4 h-4 text-[#B8924A] rounded"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer py-1">
                <span>Display Material Core &amp; Hardware Specifications</span>
                <input
                  type="checkbox"
                  checked={shareConfig.showMaterialSpecs}
                  onChange={(e) => setShareConfig({ ...shareConfig, showMaterialSpecs: e.target.checked })}
                  className="w-4 h-4 text-[#B8924A] rounded"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer py-1">
                <span>Allow Homeowner to Approve / Request Revisions</span>
                <input
                  type="checkbox"
                  checked={shareConfig.allowClientComments}
                  onChange={(e) => setShareConfig({ ...shareConfig, allowClientComments: e.target.checked })}
                  className="w-4 h-4 text-[#B8924A] rounded"
                />
              </label>
            </div>

            {/* Open Client Review Portal Shortcut */}
            <div className="p-3.5 bg-gradient-to-r from-[#1F4E5A] to-[#0A181B] rounded-xl border border-[#B8924A]/40 flex items-center justify-between text-xs shadow-md">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white block">Homeowner Review Portal</span>
                  <span className="text-[9px] font-bold uppercase bg-emerald-900/40 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded">
                    Approved ✓
                  </span>
                </div>
                <span className="text-[10px] text-white/60">
                  Clients can inspect moodboards, approve line items &amp; comment on finishes
                </span>
              </div>
              <Link
                href="/studio/review"
                onClick={() => setIsShareModalOpen(false)}
                className="px-3.5 py-1.5 bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Open Portal →</span>
              </Link>
            </div>

            {/* Direct Room PDF Export Shortcut */}
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-white block">Download Room-Wise PDF</span>
                <span className="text-[10px] text-white/60">Generate styled client presentation PDF</span>
              </div>
              <button
                onClick={() => {
                  setIsShareModalOpen(false);
                  setIsPdfPreviewOpen(true);
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Room PDF</span>
              </button>
            </div>

            <div className="flex justify-end pt-2 border-t border-white/10">
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="px-5 py-2 bg-[#1F4E5A] hover:bg-[#15363E] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. MODAL: PROPOSAL VERSION MANAGER & AUDIT TRAIL                          */}
      {/* ========================================================================= */}
      {isVersionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E2024] rounded-2xl border border-[#B8924A]/60 max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#1F4E5A] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                    Version Control
                  </span>
                  <span className="text-[10px] font-mono font-bold bg-[#1F4E5A] text-teal-200 px-2 py-0.5 rounded">
                    Active: {currentVersion}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-white">
                  Proposal Version History &amp; Client Feedback
                </h3>
              </div>
              <button
                onClick={() => setIsVersionModalOpen(false)}
                className="p-1 rounded-lg text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Existing Versions List */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-white/60 uppercase tracking-wider block">
                Recorded Iterations
              </span>

              {moodboardVersionsList.map((ver) => {
                const isActive = ver.versionId === currentVersion;

                return (
                  <div
                    key={ver.versionId}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-[#1F4E5A]/40 border-[#B8924A]'
                        : 'bg-[#071316] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-[#B8924A] bg-black/40 px-2 py-0.5 rounded">
                          {ver.versionId}
                        </span>
                        <span className="font-bold text-white text-xs">{ver.versionName}</span>
                        {isActive && (
                          <span className="text-[9px] font-bold uppercase bg-[#B8924A] text-white px-1.5 py-0.2 rounded">
                            Active
                          </span>
                        )}
                        {ver.clientApproved && (
                          <span className="text-[9px] font-bold uppercase bg-emerald-900/40 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded">
                            Approved ✓
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-white/40">
                        {new Date(ver.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>

                    <p className="text-xs text-white/70 leading-relaxed">{ver.changeSummary}</p>

                    <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-white/50">
                      <span>Taste Alignment: <strong className="text-white">{ver.tasteMatchPercent}%</strong></span>
                      {!isActive && (
                        <button
                          onClick={() => {
                            setCurrentVersion(ver.versionId);
                            showNotification(`Switched active proposal to ${ver.versionId}`);
                          }}
                          className="text-[#B8924A] hover:underline font-bold"
                        >
                          Set as Active →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Create New Version Form */}
            <div className="bg-[#071316] p-4 rounded-xl border border-white/10 space-y-3">
              <span className="text-xs font-bold text-[#B8924A] uppercase tracking-wider block">
                + Create &amp; Lock New Version
              </span>

              <div>
                <label className="text-[11px] text-white/60 block mb-1">Version Title / Phase Name:</label>
                <input
                  type="text"
                  value={newVersionNameInput}
                  onChange={(e) => setNewVersionNameInput(e.target.value)}
                  placeholder="e.g. Value-Engineered Master Suite &amp; Acrylic Kitchen"
                  className="w-full bg-[#0E2024] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-hidden focus:border-[#B8924A]"
                />
              </div>

              <div>
                <label className="text-[11px] text-white/60 block mb-1">Change Summary &amp; Client Alterations:</label>
                <input
                  type="text"
                  value={newVersionSummaryInput}
                  onChange={(e) => setNewVersionSummaryInput(e.target.value)}
                  placeholder="e.g. Switched living marble to Statuario slab and confirmed Blum hinges"
                  className="w-full bg-[#0E2024] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-hidden focus:border-[#B8924A]"
                />
              </div>

              <button
                onClick={() => {
                  if (!newVersionNameInput.trim()) {
                    showNotification('Please enter a version title');
                    return;
                  }
                  const nextVerTag = `v1.${moodboardVersionsList.length + 1}`;
                  const newVerObj: MoodboardVersion = {
                    versionId: nextVerTag,
                    versionName: newVersionNameInput.trim(),
                    createdAt: new Date().toISOString(),
                    createdByName: studioState.profile.fullName || 'Ar. Rohan Varma',
                    status: 'PENDING',
                    changeSummary: newVersionSummaryInput.trim() || 'Updated finishes and quantities in moodboard & BOQ.',
                    tasteMatchPercent: 95,
                    roomSnapshotsCount: 4,
                    itemsCount: moodboardItems.length,
                    clientApproved: false,
                    feedbacks: [],
                  };

                  const updatedList = [newVerObj, ...moodboardVersionsList];
                  setMoodboardVersionsList(updatedList);
                  setCurrentVersion(nextVerTag);
                  setNewVersionNameInput('');
                  setNewVersionSummaryInput('');
                  showNotification(`✓ Created and activated proposal version ${nextVerTag}!`);
                }}
                className="w-full py-2 bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save As New Version</span>
              </button>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <Link
                href="/studio/review"
                onClick={() => setIsVersionModalOpen(false)}
                className="text-xs text-amber-300 hover:underline flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview in Client Review Portal →</span>
              </Link>

              <button
                onClick={() => setIsVersionModalOpen(false)}
                className="px-4 py-1.5 bg-[#1F4E5A] hover:bg-[#15363E] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      </div>

      {/* DEDICATED MULTI-PAGE PRINT TARGET ROOT (FREED FROM SCREEN/MODAL OVERFLOW) */}
      <div id="piqqe-luxury-pdf-print-root" className="hidden print:block print:w-full print:h-auto print:overflow-visible">
        {renderLuxuryPdfDocument(false)}
      </div>
    </>
  );
}
