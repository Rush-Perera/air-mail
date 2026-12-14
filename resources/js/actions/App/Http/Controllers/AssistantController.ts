import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AssistantController::store
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/assistant',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AssistantController::store
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AssistantController::store
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AssistantController::store
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AssistantController::store
 * @see app/Http/Controllers/AssistantController.php:14
 * @route '/assistant'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\AssistantController::ask
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
export const ask = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ask.url(options),
    method: 'post',
})

ask.definition = {
    methods: ["post"],
    url: '/assistant/ask',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AssistantController::ask
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
ask.url = (options?: RouteQueryOptions) => {
    return ask.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AssistantController::ask
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
ask.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ask.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\AssistantController::ask
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
    const askForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: ask.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\AssistantController::ask
 * @see app/Http/Controllers/AssistantController.php:28
 * @route '/assistant/ask'
 */
        askForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: ask.url(options),
            method: 'post',
        })
    
    ask.form = askForm
const AssistantController = { store, ask }

export default AssistantController