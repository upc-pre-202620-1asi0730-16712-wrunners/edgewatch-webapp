import {BaseApi} from "@/shared/infrastructure/base-api.js";
import {BaseEndpoint} from "@/shared/infrastructure/base-endpoint.js";

const customersEndpointPath = import.meta.env.VITE_CUSTOMERS_ENDPOINT_PATH;
const componentsEndpointPath = import.meta.env.VITE_COMPONENTS_ENDPOINT_PATH;
const recuperationsEndpointPath = import.meta.env.VITE_RECUPERATIONS_ENDPOINT_PATH;

/**
 * API gateway of the Traceability bounded context.
 * @extends BaseApi
 */
export class TraceabilityApi extends BaseApi {
    #customersEndpoint;
    #componentsEndpoint;
    #recuperationsEndpoint;

    constructor() {
        super();
        this.#customersEndpoint = new BaseEndpoint(this, customersEndpointPath);
        this.#componentsEndpoint = new BaseEndpoint(this, componentsEndpointPath);
        this.#recuperationsEndpoint = new BaseEndpoint(this, recuperationsEndpointPath);
    }

    /** GET /customers: customers of the signed-in organization (resolved from the token). */
    getCustomers() {
        return this.#customersEndpoint.getAll();
    }

    getCustomerById(id) {
        return this.#customersEndpoint.getById(id);
    }

    createCustomer(resource) {
        return this.#customersEndpoint.create(resource);
    }

    updateCustomer(resource) {
        return this.#customersEndpoint.update(resource.id, resource);
    }

    deleteCustomer(id) {
        return this.#customersEndpoint.delete(id);
    }

    getComponents() {
        return this.#componentsEndpoint.getAll();
    }

    getComponentById(id) {
        return this.#componentsEndpoint.getById(id);
    }

    createComponent(resource) {
        return this.#componentsEndpoint.create(resource);
    }

    updateComponent(resource) {
        return this.#componentsEndpoint.update(resource.id, resource);
    }

    /** GET /recuperations: recuperations of the signed-in organization (resolved from the token). */
    /** GET /components/{id}/history: component, recuperations (with linked sessions) and field returns. */
    getComponentHistory(componentId) {
        return this.#componentsEndpoint.getNested(componentId, "history");
    }

    getFieldReturnsByComponentId(componentId) {
        return this.#componentsEndpoint.getNested(componentId, "field-returns");
    }

    /** POST /components/{id}/field-returns with {hourmeterAtReturn, returnedAt, reason} */
    registerFieldReturn(componentId, resource) {
        return this.#componentsEndpoint.createNested(componentId, "field-returns", resource);
    }

    /** GET /components/{id}/quality-certificates (Reporting, nested under the component) */
    getQualityCertificatesByComponentId(componentId) {
        return this.#componentsEndpoint.getNested(componentId, "quality-certificates");
    }

    getRecuperations() {
        return this.#recuperationsEndpoint.getAll();
    }

    /** GET /customers/{id}/components */
    getComponentsByCustomerId(customerId) {
        return this.#customersEndpoint.getNested(customerId, "components");
    }

    /** GET /customers/{id}/recuperations */
    getRecuperationsByCustomerId(customerId) {
        return this.#customersEndpoint.getNested(customerId, "recuperations");
    }

    getRecuperationById(id) {
        return this.#recuperationsEndpoint.getById(id);
    }

    createRecuperation(resource) {
        return this.#recuperationsEndpoint.create(resource);
    }

    updateRecuperation(resource) {
        return this.#recuperationsEndpoint.update(resource.id, resource);
    }

    patchRecuperation(id, changes) {
        return this.#recuperationsEndpoint.patch(id, changes);
    }
}
