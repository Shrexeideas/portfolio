import { useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Expand,
  FolderGit2,
  Image as ImageIcon,
  Minimize2,
  X,
} from 'lucide-react';
import {
  TECH_CATEGORIES,
  TECH_HANGING_CARDS,
  TECH_PROJECTS,
  TECH_STACK_GROUPS,
  type TechCategory,
} from '../../data/portfolioData';
import { filterTechProjects } from '../../studio/portfolioLogic';

interface TechExperimentsPanelProps {
  selectedCategory: TechCategory;
  onSelectCategory: (cat: TechCategory) => void;
  selectedProjectId: string | null;
  onSelectProject: (projectId: string | null) => void;
  onClosePanel: () => void;
}

export default function TechExperimentsPanel({
  selectedCategory,
  onSelectCategory,
  selectedProjectId,
  onSelectProject,
  onClosePanel,
}: TechExperimentsPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const visibleProjects = filterTechProjects(selectedCategory, TECH_PROJECTS);
  const activeProject = selectedProjectId
    ? TECH_PROJECTS.find((p) => p.id === selectedProjectId) ?? null
    : null;

  return (
    <aside
      aria-label="Tech and Experiments Lab Panel"
      className={`w-full flex flex-col bg-[#FCF9F4] border border-[#302832]/15 shadow-2xl transition-all duration-300 ${
        expanded ? 'max-w-[90vw] max-h-[80vh]' : 'max-w-[560px] max-h-[76vh]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E5DDD3]">
        <div>
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#765C48]">
            Room C · The Machine Library
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#302832] mt-1">
            Tech &amp; Experiments
          </h2>
          <p className="text-xs text-[#6B616E] mt-1">
            6 Hanging Tech Cards: AI/ML, Generative AI, AI Agents, Game Dev, Research &amp; Tech Stack.
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Compact Lab Drawer' : 'Expand Lab Workspace'}
            aria-label={expanded ? 'Compact Lab Drawer' : 'Expand Lab Workspace'}
            className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClosePanel}
            aria-label="Close Tech and Experiments Panel"
            className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="px-6 py-3 border-b border-[#E5DDD3] flex flex-wrap gap-1.5 bg-[#F8F3EE]">
        {TECH_CATEGORIES.map((category) => {
          const active = category === selectedCategory;
          return (
            <button
              key={category}
              type="button"
              onClick={() => {
                onSelectCategory(category);
                if (category === 'Tech Stack') {
                  onSelectProject(null);
                }
              }}
              className={`px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer border ${
                active
                  ? 'bg-[#302832] text-[#F8F3EE] border-[#302832]'
                  : 'bg-[#FCF9F4] text-[#5E5263] border-[#D8CFC4] hover:border-[#80D6B7]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Main Scrollable Content */}
      <div className="p-6 overflow-y-auto studio-scroll space-y-5">
        {activeProject && selectedCategory !== 'Tech Stack' ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onSelectProject(null)}
              className="text-xs font-medium text-[#765C48] hover:text-[#302832] underline underline-offset-4 cursor-pointer"
            >
              ← Back to all {selectedCategory === 'All' ? 'projects' : selectedCategory}
            </button>

            <div className="border border-[#DED4C8] bg-[#FFFDF9] p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#765C48]">
                    {activeProject.category}
                  </span>
                  <h3 className="font-serif text-2xl text-[#302832] mt-1 leading-snug">
                    {activeProject.title}
                  </h3>
                </div>
                <span
                  className="w-3 h-3 mt-1.5 shrink-0"
                  style={{ backgroundColor: activeProject.accentColor }}
                />
              </div>

              <p className="text-sm text-[#4E4552] leading-relaxed">{activeProject.summary}</p>

              <div className="pt-3 border-t border-[#ECE4DA]">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#765C48] mb-1.5">
                  Technologies Used
                </p>
                <p className="font-mono text-xs text-[#302832]">
                  {activeProject.technologies.join(' · ')}
                </p>
              </div>

              <div className="pt-3 border-t border-[#ECE4DA]">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#765C48] mb-2">
                  Project Images
                </p>
                {activeProject.screenshots.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeProject.screenshots.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt={`${activeProject.title} screenshot ${i + 1}`}
                        loading="lazy"
                        className="w-full aspect-video object-cover border border-[#E5DDD3]"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-4 border border-dashed border-[#80D6B7] bg-[#F8F3EE] flex items-start gap-3">
                    <ImageIcon className="w-4 h-4 text-[#765C48] mt-0.5 shrink-0" />
                    <p className="text-xs text-[#5E5263] leading-relaxed">
                      {activeProject.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#ECE4DA] flex flex-wrap gap-3 items-center">
                {activeProject.githubUrl ? (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#302832] text-[#F8F3EE] text-xs font-medium hover:bg-[#493E4B] transition-colors"
                  >
                    <FolderGit2 className="w-3.5 h-3.5" />
                    GitHub Repository
                  </a>
                ) : null}
                {activeProject.liveDemoUrl ? (
                  <a
                    href={activeProject.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#302832] text-[#302832] text-xs font-medium hover:bg-[#302832] hover:text-[#F8F3EE] transition-colors"
                  >
                    Live Demo
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : null}
                {!activeProject.githubUrl && !activeProject.liveDemoUrl && (
                  <p className="font-mono text-[11px] text-[#765C48]">
                    Repository &amp; live demo URLs can be attached in portfolioData.ts
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* 6 Hanging Tech Cards Quick Grid */}
            {selectedCategory === 'All' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {TECH_HANGING_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(card.category);
                      onSelectProject(card.linkedProjectId ?? null);
                    }}
                    className="text-left p-3 bg-[#FFFDF9] border border-[#DDD3C7] hover:border-[#302832] transition-colors cursor-pointer"
                  >
                    <span
                      className="block w-full h-1.5 mb-2"
                      style={{ backgroundColor: card.accentColor }}
                      aria-hidden="true"
                    />
                    <p className="font-serif text-sm text-[#302832] leading-snug">
                      {card.title}
                    </p>
                    <p className="text-[10px] text-[#765C48] mt-1 line-clamp-1">
                      {card.subtitle}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* Project Cards List */}
            {selectedCategory !== 'Tech Stack' && (
              <div className="space-y-3">
                {visibleProjects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    className="w-full text-left p-4 bg-[#FFFDF9] border border-[#DDD3C7] hover:border-[#80D6B7] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#765C48]">
                          {project.category}
                        </p>
                        <h3 className="font-serif text-lg text-[#302832] mt-0.5 group-hover:text-[#5B4563]">
                          {project.title}
                        </h3>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#765C48] shrink-0 mt-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                    <p className="text-xs text-[#5E5263] mt-2 leading-relaxed line-clamp-2">
                      {project.summary}
                    </p>
                    <p className="font-mono text-[11px] text-[#765C48] mt-3">
                      {project.technologies.join(' · ')}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* Interactive Tech Stack Display */}
            {(selectedCategory === 'All' || selectedCategory === 'Tech Stack') && (
              <div className="p-5 bg-[#F6EFE8] border border-[#DED4C8] space-y-4">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#302832]" />
                  <h3 className="font-serif text-xl text-[#302832]">Technology Stack</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {TECH_STACK_GROUPS.map((grp) => (
                    <div key={grp.group} className="bg-[#FCF9F4] border border-[#E5DDD3] p-3.5">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#765C48]">
                        {grp.group}
                      </p>
                      <p className="text-sm font-medium text-[#302832] mt-1.5">
                        {grp.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
