import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\CampaignController::store
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/campaigns',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CampaignController::store
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::store
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CampaignController::store
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::store
 * @see app/Http/Controllers/CampaignController.php:49
 * @route '/campaigns'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\CampaignController::preview
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
export const preview = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: preview.url(options),
    method: 'post',
})

preview.definition = {
    methods: ["post"],
    url: '/campaigns/preview',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CampaignController::preview
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
preview.url = (options?: RouteQueryOptions) => {
    return preview.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::preview
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
preview.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: preview.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CampaignController::preview
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
    const previewForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: preview.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::preview
 * @see app/Http/Controllers/CampaignController.php:42
 * @route '/campaigns/preview'
 */
        previewForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: preview.url(options),
            method: 'post',
        })
    
    preview.form = previewForm
/**
* @see \App\Http\Controllers\CampaignController::update
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
export const update = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/campaigns/{id}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\CampaignController::update
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
update.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return update.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::update
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
update.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\CampaignController::update
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
    const updateForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::update
 * @see app/Http/Controllers/CampaignController.php:67
 * @route '/campaigns/{id}'
 */
        updateForm.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\CampaignController::exportMethod
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
export const exportMethod = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportMethod.url(args, options),
    method: 'get',
})

exportMethod.definition = {
    methods: ["get","head"],
    url: '/campaigns/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CampaignController::exportMethod
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
exportMethod.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return exportMethod.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::exportMethod
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
exportMethod.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportMethod.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CampaignController::exportMethod
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
exportMethod.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportMethod.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\CampaignController::exportMethod
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
    const exportMethodForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportMethod.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\CampaignController::exportMethod
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
        exportMethodForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportMethod.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\CampaignController::exportMethod
 * @see app/Http/Controllers/CampaignController.php:88
 * @route '/campaigns/{id}'
 */
        exportMethodForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportMethod.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportMethod.form = exportMethodForm
/**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
export const suppress = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: suppress.url(options),
    method: 'post',
})

suppress.definition = {
    methods: ["post"],
    url: '/suppression',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
suppress.url = (options?: RouteQueryOptions) => {
    return suppress.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
suppress.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: suppress.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
    const suppressForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: suppress.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CampaignController::suppress
 * @see app/Http/Controllers/CampaignController.php:80
 * @route '/suppression'
 */
        suppressForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: suppress.url(options),
            method: 'post',
        })
    
    suppress.form = suppressForm
const CampaignController = { store, preview, update, exportMethod, suppress, export: exportMethod }

export default CampaignController