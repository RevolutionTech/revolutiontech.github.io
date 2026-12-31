import { faFilter } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useId, useState } from "react";

import styles from "./ProjectTypeFilter.module.css";
import { PROJECT_TYPE_TO_NAME, ProjectType } from "./project";

interface ProjectTypeFilterProps {
  selectedTypes: ProjectType[];
  onToggle: (type: ProjectType) => void;
}

export const ProjectTypeFilter = (props: ProjectTypeFilterProps) => {
  const isFiltering = props.selectedTypes.length > 0;
  // A list that is already filtered on arrival shows which types are selected.
  const [isExpanded, setIsExpanded] = useState(isFiltering);
  const typesId = useId();

  return (
    <div className={styles.filter}>
      <button
        type="button"
        className={
          isFiltering ? `${styles.button} ${styles.active}` : styles.button
        }
        aria-expanded={isExpanded}
        aria-controls={typesId}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <FontAwesomeIcon icon={faFilter} className={styles.icon} /> Filter
        {isFiltering && <span className={styles.visuallyHidden}>, active</span>}
      </button>
      <fieldset id={typesId} className={styles.types} hidden={!isExpanded}>
        <legend className={styles.visuallyHidden}>
          Filter by project type
        </legend>
        <div className={styles.typeButtons}>
          {Object.values(ProjectType).map((type) => (
            <button
              key={type}
              type="button"
              className={styles.button}
              aria-pressed={props.selectedTypes.includes(type)}
              onClick={() => props.onToggle(type)}
            >
              {PROJECT_TYPE_TO_NAME[type]}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
};
