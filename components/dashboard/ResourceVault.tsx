"use client";

import { Sheet, Presentation, FileText, Eye, Send, X, Plus, Link as LinkIcon, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAppStore, Resource } from "@/lib/store";

// Resource interface is now in the store

// Helper function to detect file type from Google Drive URL
const detectFileType = (url: string): "sheet" | "slide" | "doc" => {
  if (url.includes("/spreadsheets/d/") || url.includes("/spreadsheets/")) {
    return "sheet";
  }
  if (url.includes("/presentation/d/") || url.includes("/presentations/")) {
    return "slide";
  }
  if (url.includes("/document/d/") || url.includes("/documents/")) {
    return "doc";
  }
  // Default to doc for regular file links
  return "doc";
};

// Helper function to extract file ID from Google Drive URL
const extractFileId = (url: string): string | null => {
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /\/document\/d\/([a-zA-Z0-9_-]+)/,
    /\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/,
    /\/presentation\/d\/([a-zA-Z0-9_-]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

// Helper function to generate a default name from URL
const generateFileName = (url: string, type: "sheet" | "slide" | "doc"): string => {
  const fileId = extractFileId(url);
  const typeNames = {
    sheet: "Spreadsheet",
    slide: "Presentation",
    doc: "Document",
  };
  return fileId ? `${typeNames[type]} (${fileId.substring(0, 8)})` : `New ${typeNames[type]}`;
};

// TODO: Implement Google Drive API integration
// async function fetchGoogleDriveFiles(accessToken: string): Promise<Resource[]> {
//   try {
//     const response = await fetch(
//       "https://www.googleapis.com/drive/v3/files?q=mimeType!='application/vnd.google-apps.folder'&fields=files(id,name,mimeType,modifiedTime,webViewLink)",
//       {
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//         },
//       }
//     );
//     const data = await response.json();
//     return data.files.map((file: any) => ({
//       id: file.id,
//       name: file.name,
//       type: file.mimeType.includes("spreadsheet") ? "sheet" : file.mimeType.includes("presentation") ? "slide" : "doc",
//       lastModified: formatRelativeTime(file.modifiedTime),
//       link: file.webViewLink,
//     }));
//   } catch (error) {
//     console.error("Error fetching Google Drive files:", error);
//     return mockResources; // Fallback to mock data
//   }
// }

const getIcon = (type: Resource["type"]) => {
  switch (type) {
    case "sheet":
      return Sheet;
    case "slide":
      return Presentation;
    case "doc":
      return FileText;
    default:
      return FileText;
  }
};

const getIconColor = (type: Resource["type"]) => {
  switch (type) {
    case "sheet":
      return "text-green-500";
    case "slide":
      return "text-yellow-500";
    case "doc":
      return "text-blue-500";
    default:
      return "text-slate-400";
  }
};

interface ResourceVaultProps {
  accessToken?: string;
}

export default function ResourceVault({ accessToken }: ResourceVaultProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [broadcastResource, setBroadcastResource] = useState<Resource | null>(null);
  const [selectedBroadcastClass, setSelectedBroadcastClass] = useState<string>("");
  const { activeClass, resources, addResource, removeResource, updateResource, classes } = useAppStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newResourceUrl, setNewResourceUrl] = useState("");
  const [newResourceName, setNewResourceName] = useState("");
  const [draggedResource, setDraggedResource] = useState<string | null>(null);

  // useEffect(() => {
  //   if (accessToken) {
  //     fetchGoogleDriveFiles(accessToken).then(setResources);
  //   }
  // }, [accessToken]);

  const handleBroadcast = (resource: Resource) => {
    setBroadcastResource(resource);
    if (activeClass) {
      setSelectedBroadcastClass(activeClass.id);
    } else if (classes.length > 0) {
      setSelectedBroadcastClass(classes[0].id);
    }
  };

  const sendBroadcast = () => {
    if (!broadcastResource || !selectedBroadcastClass) return;
    
    const selectedClass = classes.find((c) => c.id === selectedBroadcastClass);
    if (!selectedClass) return;

    const fileLink = broadcastResource.link || "#";
    const subject = encodeURIComponent(`Resource: ${broadcastResource.name}`);
    const body = encodeURIComponent(
      `Please find the resource below:\n\n${broadcastResource.name}\n${fileLink}`
    );
    
    // Create Gmail compose URL
    const bccEmails = selectedClass.students.map(s => s.email).join(",");
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&bcc=${encodeURIComponent(bccEmails)}&su=${subject}&body=${body}`;
    
    window.open(gmailUrl, '_blank');
    setBroadcastResource(null);
    setSelectedBroadcastClass("");
  };

  const handleAddResource = () => {
    if (!newResourceUrl.trim()) return;

    const url = newResourceUrl.trim();
    const type = detectFileType(url);
    const name = newResourceName.trim() || generateFileName(url, type);
    
    const newResource: Resource = {
      id: Date.now().toString(),
      name,
      type,
      lastModified: "Just now",
      link: url,
      priority: false, // New resources start as non-priority
    };

    addResource(newResource);
    setNewResourceUrl("");
    setNewResourceName("");
    setShowAddForm(false);
  };

  const priorityResources = resources.filter((r) => r.priority);
  const futureResources = resources.filter((r) => !r.priority);

  const handleDragStart = (e: React.DragEvent, resourceId: string) => {
    setDraggedResource(resourceId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetPriority: boolean) => {
    e.preventDefault();
    if (draggedResource) {
      updateResource(draggedResource, { priority: targetPriority });
      setDraggedResource(null);
    }
  };

  const handleUrlChange = (url: string) => {
    setNewResourceUrl(url);
    // Auto-detect and suggest name if not already set
    if (!newResourceName.trim() && url.includes("drive.google.com")) {
      const type = detectFileType(url);
      setNewResourceName(generateFileName(url, type));
    }
  };

  const handleDeleteResource = (id: string) => {
    removeResource(id);
  };

  return (
    <>
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Sheet className="w-5 h-5 text-[#00AEEF]" />
            <h2 className="text-xl font-bold text-slate-200">RESOURCES</h2>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold text-sm hover:bg-[#00AEEF]/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Resource
          </button>
        </div>

        {/* Add Resource Form */}
        {showAddForm && (
          <div className="bg-[#020617] border border-[#00AEEF] rounded-sm p-4 mb-6">
            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs font-mono text-slate-400 mb-1 block">Google Drive URL</label>
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-slate-400" />
                  <input
                    type="url"
                    value={newResourceUrl}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF] font-mono text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && e.ctrlKey) handleAddResource();
                      if (e.key === "Escape") setShowAddForm(false);
                    }}
                    autoFocus
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-mono text-slate-400 mb-1 block">Name (optional - auto-detected)</label>
                <input
                  type="text"
                  value={newResourceName}
                  onChange={(e) => setNewResourceName(e.target.value)}
                  placeholder="Resource name..."
                  className="w-full bg-[#0f172a] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#00AEEF]"
                />
              </div>
              {newResourceUrl && (
                <div className="text-xs text-slate-400 font-mono">
                  Detected type: <span className="text-[#00AEEF]">
                    {detectFileType(newResourceUrl) === "sheet" ? "Spreadsheet" : 
                     detectFileType(newResourceUrl) === "slide" ? "Presentation" : "Document"}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleAddResource}
                disabled={!newResourceUrl.trim()}
                className="px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold text-sm hover:bg-[#00AEEF]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewResourceUrl("");
                  setNewResourceName("");
                }}
                className="px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold text-sm hover:bg-[#1e293b]/80 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Priority Resources Section */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-slate-200 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-[#00AEEF] rounded-full"></span>
            Priority Resources
          </h3>
          {priorityResources.length === 0 ? (
            <div
              className="min-h-[150px] border-2 border-dashed border-[#1e293b] rounded-sm bg-[#020617] flex items-center justify-center p-4"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, true)}
            >
              <p className="text-slate-500 font-mono text-sm text-center">
                Drag resources here to make them priority
              </p>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[150px] border-2 border-[#00AEEF] rounded-sm bg-[#020617]/50 p-4"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, true)}
            >
              {priorityResources.map((resource) => {
                const Icon = getIcon(resource.type);
                const iconColor = getIconColor(resource.type);
                const isHovered = hoveredId === resource.id;

                return (
                  <div
                    key={resource.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, resource.id)}
                    className="relative bg-[#0f172a] border border-[#00AEEF] rounded-sm p-4 hover:border-[#00AEEF] transition-all group cursor-move"
                    onMouseEnter={() => setHoveredId(resource.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <Icon className={`w-8 h-8 ${iconColor} flex-shrink-0`} />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-slate-200 truncate">
                          {resource.name}
                        </h3>
                        <p className="text-xs font-mono text-slate-400 mt-1">
                          {resource.lastModified}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteResource(resource.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-red-400 p-1"
                        title="Delete resource"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Action Buttons - Shows on Hover */}
                    {isHovered && (
                      <div className="absolute inset-0 bg-[#020617] border-2 border-[#00AEEF] flex flex-col items-center justify-center gap-2 rounded-sm z-20 p-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(resource.link, "_blank");
                          }}
                          className="flex items-center gap-2 px-3 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold text-sm hover:bg-[#00AEEF]/90 transition-colors w-full justify-center"
                        >
                          <Eye className="w-4 h-4" />
                          Preview
                        </button>
                        {classes.length > 0 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBroadcast(resource);
                            }}
                            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-sm font-semibold text-sm hover:bg-green-700 transition-colors w-full justify-center"
                          >
                            <Send className="w-4 h-4" />
                            Broadcast
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Future Resources Section */}
        <div>
          <h3 className="text-lg font-bold text-slate-200 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-slate-500 rounded-full"></span>
            All Resources
          </h3>
          {futureResources.length === 0 && priorityResources.length === 0 ? (
            <div className="text-center py-12 border border-[#1e293b] rounded-sm bg-[#020617]">
              <LinkIcon className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 font-mono">No resources yet. Add your first Google Drive link above.</p>
            </div>
          ) : futureResources.length === 0 ? (
            <div className="text-center py-8 border border-[#1e293b] rounded-sm bg-[#020617]">
              <p className="text-slate-400 font-mono text-sm">All resources are in priority section</p>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, false)}
            >
              {futureResources.map((resource) => {
              const Icon = getIcon(resource.type);
              const iconColor = getIconColor(resource.type);
              const isHovered = hoveredId === resource.id;

              return (
                <div
                  key={resource.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, resource.id)}
                  className="relative bg-[#020617] border border-[#1e293b] rounded-sm p-4 hover:border-[#00AEEF] transition-all group cursor-move"
                  onMouseEnter={() => setHoveredId(resource.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <Icon className={`w-8 h-8 ${iconColor} flex-shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-slate-200 truncate">
                        {resource.name}
                      </h3>
                      <p className="text-xs font-mono text-slate-400 mt-1">
                        {resource.lastModified}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteResource(resource.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-red-400 p-1"
                      title="Delete resource"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Action Buttons - Shows on Hover */}
                  {isHovered && (
                    <div className="absolute inset-0 bg-[#020617] border-2 border-[#00AEEF] flex flex-col items-center justify-center gap-2 rounded-sm z-20 p-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(resource.link, "_blank");
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold text-sm hover:bg-[#00AEEF]/90 transition-colors w-full justify-center"
                      >
                        <Eye className="w-4 h-4" />
                        Preview
                      </button>
                      {classes.length > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBroadcast(resource);
                          }}
                          className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-sm font-semibold text-sm hover:bg-green-700 transition-colors w-full justify-center"
                        >
                          <Send className="w-4 h-4" />
                          Broadcast
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            </div>
          )}
        </div>
      </div>

      {/* Broadcast Confirmation Modal */}
              {broadcastResource && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <div className="bg-[#0f172a] border-2 border-[#00AEEF] rounded-sm p-6 max-w-md w-full">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-slate-200">Broadcast Resource</h3>
                      <button
                        onClick={() => {
                          setBroadcastResource(null);
                          setSelectedBroadcastClass("");
                        }}
                        className="text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-slate-400 font-mono mb-1">File:</p>
                        <p className="text-slate-200 font-semibold">{broadcastResource.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400 font-mono mb-2">Send to:</p>
                        <select
                          value={selectedBroadcastClass}
                          onChange={(e) => setSelectedBroadcastClass(e.target.value)}
                          className="w-full bg-[#020617] border border-[#1e293b] rounded-sm px-4 py-2 text-slate-200 focus:outline-none focus:border-[#00AEEF] font-mono"
                        >
                          {classes.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.name} ({cls.students.length} students)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={sendBroadcast}
                          disabled={!selectedBroadcastClass}
                          className="flex-1 px-4 py-2 bg-[#00AEEF] text-[#020617] rounded-sm font-semibold hover:bg-[#00AEEF]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Open Gmail
                        </button>
                        <button
                          onClick={() => {
                            setBroadcastResource(null);
                            setSelectedBroadcastClass("");
                          }}
                          className="px-4 py-2 bg-[#1e293b] text-slate-200 rounded-sm font-semibold hover:bg-[#1e293b]/80 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
    </>
  );
}

