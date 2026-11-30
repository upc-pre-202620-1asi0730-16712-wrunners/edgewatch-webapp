export const TAG_ROLES = ["ANALOG_READING", "FAULT_INDICATOR", "RECIPE_NUMBER", "SPRAY_ACTIVE", "IGNORED"];
export const TAG_MAPPING_STATUSES = ["PROPOSED", "CONFIRMED"];

/**
 * Domain entity: a tag of the controller tag file with the mapping proposed by the platform and, once confirmed, the subsystem and parameter it feeds.
 */
export class ControllerTag {
    constructor({
                    id = null, controllerId = null, tagName = "", dataType = "REAL", description = "", role = "ANALOG_READING",
                    proposedSubsystemType = null, subsystemId = null, parameter = null, mappingStatus = "PROPOSED", confirmedAt = null
                }) {
        this.id = id;
        this.controllerId = controllerId;
        this.tagName = tagName;
        this.dataType = dataType;
        this.description = description;
        this.role = role;
        this.proposedSubsystemType = proposedSubsystemType;
        this.subsystemId = subsystemId;
        this.parameter = parameter;
        this.mappingStatus = mappingStatus;
        this.confirmedAt = confirmedAt;
    }

    get isConfirmed() {
        return this.mappingStatus === "CONFIRMED";
    }

    /** Analog readings and fault indicators point to a subsystem. */
    get needsSubsystem() {
        return this.role === "ANALOG_READING" || this.role === "FAULT_INDICATOR";
    }

    /** Only analog readings name a process parameter. */
    get needsParameter() {
        return this.role === "ANALOG_READING";
    }
}

/**
 * Parses the controller tag file (CSV with a header containing tagName/dataType/description, or a JSON array) into import rows.
 * @param {string} text file content
 * @returns {{tagName: string, dataType: string, description: string}[]}
 */
export function parseTagFile(text) {
    const trimmed = text.trim();
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        const parsed = JSON.parse(trimmed);
        const rows = Array.isArray(parsed) ? parsed : parsed.tags ?? [];
        return rows.map(r => ({tagName: String(r.tagName ?? r.name ?? r.tag ?? "").trim(), dataType: String(r.dataType ?? r.type ?? "REAL").trim(), description: String(r.description ?? "").trim()}))
            .filter(r => r.tagName);
    }
    const lines = trimmed.split(/\r?\n/).filter(l => l.trim());
    if (lines.length === 0) return [];
    const separator = lines[0].includes(";") ? ";" : ",";
    const header = lines[0].split(separator).map(h => h.trim().replace(/^"|"$/g, "").toLowerCase());
    const column = (names) => header.findIndex(h => names.includes(h));
    const nameIndex = column(["tagname", "tag_name", "name", "tag"]);
    const typeIndex = column(["datatype", "data_type", "type"]);
    const descriptionIndex = column(["description", "comment"]);
    const hasHeader = nameIndex !== -1;
    return lines.slice(hasHeader ? 1 : 0).map(line => {
        const cells = line.split(separator).map(c => c.trim().replace(/^"|"$/g, ""));
        return {
            tagName: cells[hasHeader ? nameIndex : 0] ?? "",
            dataType: (hasHeader && typeIndex !== -1 ? cells[typeIndex] : cells[1]) || "REAL",
            description: (hasHeader && descriptionIndex !== -1 ? cells[descriptionIndex] : cells[2]) || ""
        };
    }).filter(r => r.tagName);
}
