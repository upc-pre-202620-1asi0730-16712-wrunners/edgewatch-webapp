/**
 * Domain entity: what the signed-in user receives and through which channel.
 */
export class NotificationPreference {
    constructor({
                    id = null, userId = null, inAppEnabled = true, emailEnabled = false, minimumEmailSeverity = "CRITICAL",
                    parameterDeviations = true, criticalFaults = true, recurringPatterns = true, prematureFailures = true
                }) {
        this.id = id;
        this.userId = userId;
        this.inAppEnabled = inAppEnabled;
        this.emailEnabled = emailEnabled;
        this.minimumEmailSeverity = minimumEmailSeverity;
        this.parameterDeviations = parameterDeviations;
        this.criticalFaults = criticalFaults;
        this.recurringPatterns = recurringPatterns;
        this.prematureFailures = prematureFailures;
    }
}
