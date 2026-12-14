import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\OutboxController::store
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/outbox',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OutboxController::store
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OutboxController::store
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\OutboxController::store
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\OutboxController::store
 * @see app/Http/Controllers/OutboxController.php:20
 * @route '/outbox'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\OutboxController::update
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
 */
export const update = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/outbox/{id}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\OutboxController::update
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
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
* @see \App\Http\Controllers\OutboxController::update
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
 */
update.patch = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\OutboxController::update
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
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
* @see \App\Http\Controllers\OutboxController::update
 * @see app/Http/Controllers/OutboxController.php:68
 * @route '/outbox/{id}'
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
* @see \App\Http\Controllers\OutboxController::download
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
export const download = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/outbox/{id}/files/{index}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OutboxController::download
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
download.url = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                    index: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                                index: args.index,
                }

    return download.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{index}', parsedArgs.index.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\OutboxController::download
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
download.get = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OutboxController::download
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
download.head = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OutboxController::download
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
    const downloadForm = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: download.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OutboxController::download
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
        downloadForm.get = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OutboxController::download
 * @see app/Http/Controllers/OutboxController.php:86
 * @route '/outbox/{id}/files/{index}'
 */
        downloadForm.head = (args: { id: string | number, index: string | number } | [id: string | number, index: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    download.form = downloadForm
const OutboxController = { store, update, download }

export default OutboxController