import { useSearchParams } from "react-router";

import styles from "./ProjectList.module.css";
import { ProjectPreviewCard } from "./ProjectPreviewCard";
import { ProjectTypeFilter } from "./ProjectTypeFilter";
import { type Project, ProjectType } from "./project";

const TYPE_PARAM = "type";

interface ProjectListProps {
  projects: Project[];
  everything?: boolean;
}

export const ProjectList = (props: ProjectListProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTypes = Object.values(ProjectType).filter((type) =>
    searchParams.getAll(TYPE_PARAM).includes(type),
  );

  const toggleType = (toggledType: ProjectType) => {
    const nextTypes = selectedTypes.includes(toggledType)
      ? selectedTypes.filter((type) => type !== toggledType)
      : [...selectedTypes, toggledType];
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.delete(TYPE_PARAM);
    for (const type of nextTypes) {
      nextSearchParams.append(TYPE_PARAM, type);
    }
    // Replace, so that Back leaves the page instead of undoing each click.
    setSearchParams(nextSearchParams, { replace: true });
  };

  return (
    <>
      <ProjectTypeFilter selectedTypes={selectedTypes} onToggle={toggleType} />
      <div className={styles.projectList}>
        {props.projects
          .filter((project) => props.everything || project.visible)
          .filter(
            (project) =>
              selectedTypes.length === 0 ||
              selectedTypes.includes(project.type),
          )
          .map((project) => (
            <ProjectPreviewCard key={project.slug} project={project} />
          ))}
      </div>
    </>
  );
};
