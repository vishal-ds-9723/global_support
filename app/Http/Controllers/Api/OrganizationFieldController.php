<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\OrganizationField;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrganizationFieldController extends Controller
{
    public function store(Request $request, Organization $organization)
    {
        $data = $this->validateField($request, $organization);
        $data['sort_order'] = (int) $organization->fields()->max('sort_order') + 1;

        $field = $organization->fields()->create($data);
        $this->syncTableColumn($request, $organization, $field);

        return response()->json(['success' => true, 'message' => 'Field added successfully', 'data' => $field], 201);
    }

    public function update(Request $request, Organization $organization, OrganizationField $field)
    {
        abort_unless($field->organization_id === $organization->id, 404);

        $oldName = $field->name;
        $data = $this->validateField($request, $organization, $field);

        DB::transaction(function () use ($organization, $field, $data, $oldName) {
            $field->update($data);

            // Field ka key badla to jo fields is par depend karte hain unhe bhi update karo
            if ($oldName !== $field->name) {
                $organization->fields()->where('show_if_field', $oldName)->update(['show_if_field' => $field->name]);

                if ($organization->table_columns) {
                    $organization->update(['table_columns' => array_map(fn ($c) => $c === $oldName ? $field->name : $c, $organization->table_columns)]);
                }

                $this->syncDashboardConfig($organization, $oldName, $field->name);

                // Purani entries ka data bhi nayi key par le jao, warna table/charts me khali dikhega
                $organization->submissions()->lazyById(500)->each(function ($submission) use ($oldName, $field) {
                    $data = $submission->data ?? [];
                    if (array_key_exists($oldName, $data) && ! array_key_exists($field->name, $data)) {
                        $data[$field->name] = $data[$oldName];
                        unset($data[$oldName]);
                        $submission->update(['data' => $data]);
                    }
                });
            }

            $this->syncTableColumn(request(), $organization, $field);
        });

        return response()->json(['success' => true, 'message' => 'Field updated successfully', 'data' => $field]);
    }

    public function destroy(Organization $organization, OrganizationField $field)
    {
        abort_unless($field->organization_id === $organization->id, 404);

        DB::transaction(function () use ($organization, $field) {
            $organization->fields()->where('show_if_field', $field->name)->update(['show_if_field' => null, 'show_if_value' => null]);
            $field->delete();

            if ($organization->table_columns) {
                $organization->update(['table_columns' => array_values(array_diff($organization->table_columns, [$field->name]))]);
            }

            $this->syncDashboardConfig($organization, $field->name, null);
        });

        return response()->json(['success' => true, 'message' => 'Field deleted successfully']);
    }

    public function reorder(Request $request, Organization $organization)
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => ['integer', Rule::exists('organization_fields', 'id')->where('organization_id', $organization->id)],
        ]);

        DB::transaction(function () use ($validated) {
            foreach ($validated['ids'] as $index => $id) {
                OrganizationField::whereKey($id)->update(['sort_order' => $index + 1]);
            }
        });

        return response()->json(['success' => true, 'data' => $organization->fields()->get()]);
    }

    /**
     * Field form me "Data table me dikhana hai?" ka jawab organization ke table_columns me save karo.
     */
    private function syncTableColumn(Request $request, Organization $organization, OrganizationField $field): void
    {
        // Columns abhi choose hi nahi hue (null) to Data page khulne par poocha jayega
        if (! $request->has('show_in_table') || $organization->table_columns === null) {
            return;
        }

        $columns = $organization->table_columns;
        $columns = array_values(array_diff($columns, [$field->name]));

        if ($request->boolean('show_in_table')) {
            $columns[] = $field->name;
        }

        $organization->update(['table_columns' => $columns]);
    }

    /**
     * Field ka key badle to admin dashboard ke cards/charts me bhi badlo; field delete ho ($newName null) to unhe hata do.
     */
    private function syncDashboardConfig(Organization $organization, string $oldName, ?string $newName): void
    {
        $config = $organization->dashboard_config;
        if (! $config) {
            return;
        }

        $prefix = "option:{$oldName}:";

        $config['cards'] = collect($config['cards'] ?? [])
            ->map(function ($card) use ($prefix, $newName) {
                if (str_starts_with($card['metric'], $prefix)) {
                    if ($newName === null) {
                        return null;
                    }
                    $card['metric'] = "option:{$newName}:".substr($card['metric'], strlen($prefix));
                }

                return $card;
            })
            ->filter()->values()->all();

        $config['widgets'] = collect($config['widgets'] ?? [])
            ->map(function ($widget) use ($oldName, $newName) {
                if (($widget['field'] ?? null) === $oldName) {
                    if ($newName === null) {
                        return null;
                    }
                    $widget['field'] = $newName;
                }

                return $widget;
            })
            ->filter()->values()->all();

        $organization->update(['dashboard_config' => $config]);
    }

    private function validateField(Request $request, Organization $organization, ?OrganizationField $field = null): array
    {
        $request->merge([
            'name' => Str::slug(Str::snake(trim($request->input('name') ?: $request->input('label', ''))), '_'),
        ]);

        $data = $request->validate([
            'label' => 'required|string|max:255',
            'name' => [
                'required', 'string', 'max:100', 'regex:/^[a-z][a-z0-9_]*$/',
                Rule::unique('organization_fields', 'name')->where('organization_id', $organization->id)->ignore($field?->id),
            ],
            'type' => ['required', Rule::in(OrganizationField::TYPES)],
            'placeholder' => 'nullable|string|max:255',
            'options' => [Rule::requiredIf(in_array($request->type, OrganizationField::OPTION_TYPES)), 'nullable', 'array'],
            'options.*' => 'required|string|max:255',
            'is_required' => 'boolean',
            'min_length' => 'nullable|integer|min:0',
            'max_length' => 'nullable|integer|min:1|gte:min_length',
            'width' => ['required', Rule::in(['half', 'full'])],
            'show_if_field' => [
                'nullable', 'string', Rule::notIn([$request->name]),
                Rule::exists('organization_fields', 'name')->where('organization_id', $organization->id),
            ],
            'show_if_value' => 'nullable|required_with:show_if_field|string|max:255',
            'show_in_table' => 'nullable|boolean',
        ], [
            'name.regex' => 'Field key must start with a letter and contain only lowercase letters, numbers and underscores.',
            'show_if_field.not_in' => 'A field cannot depend on itself.',
        ]);

        if (! in_array($data['type'], OrganizationField::OPTION_TYPES)) {
            $data['options'] = null;
        } else {
            $data['options'] = array_values(array_unique(array_map('trim', $data['options'])));
        }

        unset($data['show_in_table']);

        if (empty($data['show_if_field'])) {
            $data['show_if_field'] = null;
            $data['show_if_value'] = null;
        }

        return $data;
    }
}
